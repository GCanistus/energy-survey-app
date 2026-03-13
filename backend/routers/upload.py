import io

import pandas as pd
from fastapi import APIRouter, File, HTTPException, Request, UploadFile

from services.data_loader import validate_dataframe

router = APIRouter()


@router.post("/api/upload")
async def upload_csv(request: Request, file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are accepted.")

    try:
        contents = await file.read()
        df = pd.read_csv(io.BytesIO(contents))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}") from exc

    missing = validate_dataframe(df)
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {missing}",
        )

    request.app.state.dataframe = df

    preview = df.head(5).to_dict(orient="records")
    # Convert any non-serialisable numpy types in preview
    for row in preview:
        for k, v in row.items():
            if hasattr(v, "item"):
                row[k] = v.item()

    return {
        "success": True,
        "rows": len(df),
        "columns": df.columns.tolist(),
        "preview": preview,
    }
