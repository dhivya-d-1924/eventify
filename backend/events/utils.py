from rest_framework.views import exception_handler
def api_exception_handler(exc, context):
    resp = exception_handler(exc, context)
    if resp is None:
        return resp
    if isinstance(resp.data, dict) and "detail" in resp.data:
        resp.data = {"error": str(resp.data["detail"]), "errors": {}}
    else:
        resp.data = {"error": "Validation failed.", "errors": resp.data}
    return resp
