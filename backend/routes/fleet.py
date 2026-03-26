import os
import boto3
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime

router = APIRouter()


def get_ec2():
    return boto3.client("ec2", region_name=os.getenv("AWS_REGION", "us-east-1"))


def get_dynamodb():
    return boto3.resource("dynamodb", region_name=os.getenv("AWS_REGION", "us-east-1"))


class LaunchRequest(BaseModel):
    instance_type: str = "t3.micro"
    count: int = 1


def get_fleet_table():
    return get_dynamodb().Table(os.getenv("FLEET_TABLE"))


def get_instance_status(state: str) -> str:
    mapping = {
        "running": "healthy",
        "stopped": "stopped",
        "pending": "starting",
        "stopping": "stopping",
        "terminated": "terminated",
        "shutting-down": "terminating"
    }
    return mapping.get(state, "unknown")


@router.get("/instances")
def list_instances():
    try:
        response = get_ec2().describe_instances(
            Filters=[{"Name": "tag:ManagedBy", "Values": ["fleet-manager"]}]
        )
        instances = []
        for reservation in response["Reservations"]:
            for inst in reservation["Instances"]:
                name = next(
                    (tag["Value"] for tag in inst.get("Tags", []) if tag["Key"] == "Name"),
                    "unnamed"
                )
                instances.append({
                    "instanceId": inst["InstanceId"],
                    "name": name,
                    "type": inst["InstanceType"],
                    "status": get_instance_status(inst["State"]["Name"]),
                    "state": inst["State"]["Name"],
                    "publicIp": inst.get("PublicIpAddress", "N/A"),
                    "launchTime": inst["LaunchTime"].isoformat()
                })
        return {"instances": instances, "total": len(instances)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/launch")
def launch_instance(body: LaunchRequest):
    try:
        response = get_ec2().run_instances(
            ImageId="ami-08b82e20afc4c4034",
            InstanceType=body.instance_type,
            MinCount=body.count,
            MaxCount=body.count,
            SubnetId=os.getenv("SUBNET_ID"),
            SecurityGroupIds=[os.getenv("SECURITY_GROUP_ID")],
            TagSpecifications=[{
                "ResourceType": "instance",
                "Tags": [
                    {"Key": "Name", "Value": "fleet-instance"},
                    {"Key": "ManagedBy", "Value": "fleet-manager"}
                ]
            }]
        )

        launched = []
        table = get_fleet_table()

        for inst in response["Instances"]:
            instance_id = inst["InstanceId"]
            table.put_item(Item={
                "instanceId": instance_id,
                "status": "starting",
                "type": body.instance_type,
                "createdAt": datetime.utcnow().isoformat(),
                "reason": "manual-launch"
            })
            launched.append(instance_id)

        return {"message": f"Launched {len(launched)} instance(s)", "instanceIds": launched}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/stop/{instance_id}")
def stop_instance(instance_id: str):
    try:
        get_ec2().stop_instances(InstanceIds=[instance_id])
        get_fleet_table().update_item(
            Key={"instanceId": instance_id},
            UpdateExpression="SET #s = :s",
            ExpressionAttributeNames={"#s": "status"},
            ExpressionAttributeValues={":s": "stopping"}
        )
        return {"message": f"Instance {instance_id} is stopping"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/terminate/{instance_id}")
def terminate_instance(instance_id: str):
    try:
        get_ec2().terminate_instances(InstanceIds=[instance_id])
        get_fleet_table().update_item(
            Key={"instanceId": instance_id},
            UpdateExpression="SET #s = :s",
            ExpressionAttributeNames={"#s": "status"},
            ExpressionAttributeValues={":s": "terminated"}
        )
        return {"message": f"Instance {instance_id} has been terminated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/metrics/{instance_id}")
def get_instance_metrics(instance_id: str):
    try:
        cloudwatch = boto3.client("cloudwatch", region_name=os.getenv("AWS_REGION"))
        from datetime import timedelta

        end_time = datetime.utcnow()
        start_time = end_time - timedelta(hours=1)

        response = cloudwatch.get_metric_statistics(
            Namespace="AWS/EC2",
            MetricName="CPUUtilization",
            Dimensions=[{"Name": "InstanceId", "Value": instance_id}],
            StartTime=start_time,
            EndTime=end_time,
            Period=300,
            Statistics=["Average"]
        )

        datapoints = sorted(response["Datapoints"], key=lambda x: x["Timestamp"])
        return {
            "instanceId": instance_id,
            "metric": "CPUUtilization",
            "datapoints": [
                {"time": dp["Timestamp"].isoformat(), "value": round(dp["Average"], 2)}
                for dp in datapoints
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
