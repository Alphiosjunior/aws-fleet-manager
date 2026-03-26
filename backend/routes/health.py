import os
import boto3
from fastapi import APIRouter, HTTPException

router = APIRouter()


def get_ec2():
    return boto3.client("ec2", region_name=os.getenv("AWS_REGION", "us-east-1"))


@router.get("/")
def fleet_health():
    try:
        response = get_ec2().describe_instances(
            Filters=[{"Name": "tag:ManagedBy", "Values": ["fleet-manager"]}]
        )

        summary = {"healthy": 0, "stopped": 0, "starting": 0, "terminating": 0, "total": 0}

        for reservation in response["Reservations"]:
            for inst in reservation["Instances"]:
                state = inst["State"]["Name"]
                summary["total"] += 1
                if state == "running":
                    summary["healthy"] += 1
                elif state == "stopped":
                    summary["stopped"] += 1
                elif state == "pending":
                    summary["starting"] += 1
                elif state in ["shutting-down", "terminating"]:
                    summary["terminating"] += 1

        overall = "healthy" if summary["healthy"] == summary["total"] and summary["total"] > 0 else "degraded" if summary["healthy"] > 0 else "critical"

        return {"status": overall, "summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
