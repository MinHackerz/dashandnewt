"""Share character designs stored in a Modal Volume as one zip over plain HTTPS.

Cloud Claude sessions can't use the `modal` CLI (it speaks gRPC, which their network proxy doesn't
carry), but they can download from a Modal web endpoint. Run on a machine where Modal is logged in:

    modal volume ls                                   # find the volume with the designs
    MODAL_VOLUME=<volume-name> modal deploy tools/modal_share_assets.py
    # → prints https://<workspace>--dash-assets-share-zip-assets.modal.run ; give that URL to Claude
    #   (add ?path=<folder> to share only one folder of the volume)
    modal app stop dash-assets-share                  # afterwards: take the URL down

Only image files are included. Anyone with the URL can download them while the app is deployed,
so stop it once the download is done.
"""
import io
import os
import zipfile

import modal

VOLUME = os.environ.get("MODAL_VOLUME", "")
app = modal.App("dash-assets-share")
image = modal.Image.debian_slim().pip_install("fastapi[standard]")
EXTS = (".png", ".webp", ".jpg", ".jpeg", ".svg", ".gif")


@app.function(volumes={"/v": modal.Volume.from_name(VOLUME)}, image=image, timeout=300)
@modal.fastapi_endpoint(method="GET")
def zip_assets(path: str = ""):
    from fastapi import HTTPException
    from fastapi.responses import Response

    root = os.path.normpath(os.path.join("/v", path.lstrip("/")))
    if not root.startswith("/v") or not os.path.isdir(root):
        raise HTTPException(404, f"no folder {path!r} in the volume")
    buf = io.BytesIO()
    n = 0
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_STORED) as z:
        for d, _, files in os.walk(root):
            for f in sorted(files):
                if f.lower().endswith(EXTS):
                    p = os.path.join(d, f)
                    z.write(p, os.path.relpath(p, root))
                    n += 1
    if n == 0:
        raise HTTPException(404, f"no images under {path!r}")
    return Response(buf.getvalue(), media_type="application/zip", headers={"Content-Disposition": "attachment; filename=characters.zip"})
