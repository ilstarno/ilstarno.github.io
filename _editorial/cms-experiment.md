# Detached CMS experiment

Executed using OpenSSL 3.5.5 (27 Jan 2026) with Python 3 and a temporary directory. The certificate is ephemeral and self-signed; no certificate or private key is retained. The test is a text-message CMS experiment, not a signed-PDF fixture or a full PKI policy evaluation.

Run `python3 _editorial/cms-experiment.py` from a repository checkout with OpenSSL on PATH.

Observed output:

```
original, integrity only True
modified content, integrity only False
appended content, integrity only False
original, explicitly trusted test cert True
```

The four outcomes were observed in the local experiment. The first three use integrity-only verification; the fourth explicitly supplies the generated certificate as trust anchor and uses the generic purpose option. These choices are laboratory controls, not deployment policy. No timing or product comparisons were made.

Sources examined: ISO 32000-2 published corrections to clauses 7 and 12; RFC 5652 sections 5.3–5.6 and 11; RFC 5280 and RFC 3161 introductory material and section references; ETSI EN 319 142-1 V1.3.1 pages 16 and 18, page images checked. The complete ISO text, full PKI policy and genuine PDF fixtures remain outstanding.
