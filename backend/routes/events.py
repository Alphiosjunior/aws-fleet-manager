import os
import boto3
from fastapi import APIRouter, HTTPException

router = APIRouter()


def get_events_table():
    dynamodb = boto3.resource("dynamodb", region_name=os.getenv("AWS_REGION", "us-east-1"))
    return dynamodb.Table(os.getenv("EVENTS_TABLE"))


@router.get("/")
def list_events():
    try:
        response = get_events_table().scan()
        events = sorted(
            response.get("Items", []),
            key=lambda x: x.get("timestamp", ""),
            reverse=True
        )
        return {"events": events, "total": len(events)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
