#!/usr/bin/env python3
"""Apply the versioned GitHub repository settings using an authenticated gh CLI."""

import json
from pathlib import Path
import subprocess


REPOSITORY = "stylbandeira/party-hug"
ROOT = Path(__file__).resolve().parent.parent


def api(path, method="GET", payload=None):
    command = ["gh", "api", f"repos/{REPOSITORY}/{path}".rstrip("/"), "--method", method]
    if payload is not None:
        command += ["--input", "-"]
    result = subprocess.run(
        command,
        input=json.dumps(payload) if payload is not None else None,
        text=True,
        capture_output=True,
        check=True,
    )
    return json.loads(result.stdout) if result.stdout.strip() else None


def main():
    # Both permanent branches and the promotion workflow must exist before enforcing rules.
    for branch in ("develop", "main"):
        api(f"branches/{branch}")
    api("contents/.github/workflows/promotion-policy.yml?ref=main")
    api("contents/.github/workflows/semantic-policy.yml?ref=main")
    policy = json.loads((ROOT / ".github/actions-policies/pr-metadata.json").read_text())
    policies = api("actions/policies?per_page=100")["policies"]
    policy_id = next((item["id"] for item in policies if item["name"] == policy["name"]), None)
    policy_path = f"actions/policies/{policy_id}" if policy_id else "actions/policies"
    api(policy_path, "PUT" if policy_id else "POST", policy)
    print("Applied trusted PR metadata event policy")
    api("", "PATCH", {
        "allow_squash_merge": True,
        "allow_merge_commit": True,
        "allow_rebase_merge": False,
        "delete_branch_on_merge": True,
        "squash_merge_commit_title": "PR_TITLE",
        "squash_merge_commit_message": "PR_BODY",
    })
    api("actions/permissions/workflow", "PUT", {
        "default_workflow_permissions": "read",
        "can_approve_pull_request_reviews": True,
    })
    existing = {item["name"]: item["id"] for item in api("rulesets?per_page=100")}
    for branch in ("develop", "main"):
        payload = json.loads((ROOT / ".github" / "rulesets" / f"{branch}.json").read_text())
        ruleset_id = existing.get(payload["name"])
        path = f"rulesets/{ruleset_id}" if ruleset_id else "rulesets"
        result = api(path, "PUT" if ruleset_id else "POST", payload)
        print(f"Applied {result['name']} (id {result['id']})")


if __name__ == "__main__":
    main()
