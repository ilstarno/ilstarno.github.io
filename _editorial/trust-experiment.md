# Signature trust experiment

Run with Python 3, pypdf 5.9.0 and OpenSSL 3.5.5. Execute `python _editorial/trust-experiment.py`. Temporary keys and certificates are generated locally and deleted on exit. No external service or real identity is involved.

Observed output:

```
OpenSSL 3.5.5 27 Jan 2026 (Library: OpenSSL 3.5.5 27 Jan 2026)
PDF bytes: 17339 ByteRange: (0, 717, 17103, 236) covered: 953
integrity only accepted
right anchor accepted
wrong anchor rejected
wrong purpose rejected
after leaf expiration rejected
changed covered text rejected
```

All assertions passed. The fixture is a hand-serialized PDF 1.7, not a full PAdES validation corpus. Strict pypdf parsing checks the extracted signature bytes against the DER artifact passed to OpenSSL, the ranges and both text states. OpenSSL's default CMS purpose is S/MIME signing, intentionally contrasted with TLS server use; neither represents a universal document policy. The test exercises no timestamp, CRL or OCSP, modification permissions, general PDF signature discovery, or pdfShield code. No production measurements.