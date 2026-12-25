"""Select the authoritative full staff publication without rolling back on reruns."""

FULL_WORKFLOW = '.github/workflows/publish.yml'
TRUSTED_EVENTS = {'push', 'schedule', 'workflow_dispatch', 'workflow_run'}


def latest_full_publication(runs, repository):
    candidates = [run for run in runs
                  if run.get('path') == FULL_WORKFLOW
                  and run.get('head_branch') == 'main'
                  and run.get('head_repository', {}).get('full_name') == repository
                  and run.get('event') in TRUSTED_EVENTS
                  and run.get('status') == 'completed'
                  and run.get('conclusion') == 'success'
                  and run.get('updated_at')]
    if not candidates:
        raise RuntimeError('No successful trusted full publication; live site is unchanged')
    # GitHub lists runs by their original creation time. A successful rerun can be
    # newer than subsequently created customer-only runs while retaining its old ID.
    return max(candidates, key=lambda run: (run['updated_at'], run['id']))


def current_attempt_artifact(run, artifacts):
    # Retained artifacts from earlier attempts are not the current publication.
    expected = f"github-pages-{run['id']}-{run['run_attempt']}"
    valid = [item for item in artifacts
             if item.get('name') == expected and not item.get('expired', True)]
    if len(valid) != 1:
        raise RuntimeError('Current successful full-publication artifact unavailable or ambiguous; live site is unchanged')
    return valid[0]
