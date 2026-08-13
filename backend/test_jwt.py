from app.core.security import create_access_token, create_refresh_token, decode_token

try:
    token = create_access_token("test-sub", {"role": "student"})
    print("Encoded access token:", token[:30], "...")
    decoded = decode_token(token)
    print("Decoded token:", decoded)
    r_token = create_refresh_token("test-sub")
    print("Encoded refresh token:", r_token[:30], "...")
    r_decoded = decode_token(r_token)
    print("Decoded refresh token:", r_decoded)
except Exception as e:
    import traceback
    print("JWT test failed:", e)
    traceback.print_exc()
