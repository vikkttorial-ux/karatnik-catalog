import unittest
from publication_source import latest_full_publication, current_attempt_artifact

REPO = 'vikkttorial-ux/karatnik-catalog'


def run(run_id, updated, **changes):
    result = dict(id=run_id, updated_at=updated, created_at='2026-12-24T00:00:00Z',
                  run_attempt=1, path='.github/workflows/publish.yml', head_branch='main',
                  head_repository={'full_name': REPO}, event='schedule',
                  status='completed', conclusion='success')
    result.update(changes)
    return result


class PublicationSourceTests(unittest.TestCase):
    def test_customer_publication_cannot_become_inventory_authority(self):
        full = run(51712786688, '2026-12-25T09:47:49Z', run_attempt=4)
        customer = run(51765499835, '2026-12-25T09:49:50Z',
                       path='.github/workflows/customer-showcase.yml')
        self.assertEqual(latest_full_publication([customer, full], REPO), full)

    def test_full_rerun_is_sorted_by_completion_not_original_creation(self):
        old_created_rerun = run(10, '2026-12-25T09:47:49Z', run_attempt=4)
        newer_created_old_snapshot = run(20, '2026-12-25T08:00:00Z',
                                        created_at='2026-12-25T07:55:00Z')
        self.assertEqual(latest_full_publication([newer_created_old_snapshot, old_created_rerun], REPO)['id'], 10)

    def test_only_exact_current_attempt_is_selected(self):
        full = run(10, '2026-12-25T09:47:49Z', run_attempt=4)
        old = dict(id=100, name='github-pages-10-2', expired=False)
        new = dict(id=101, name='github-pages-10-4', expired=False)
        self.assertEqual(current_attempt_artifact(full, [old, new]), new)

    def test_missing_expired_or_duplicate_current_attempt_fails_closed(self):
        full = run(10, '2026-12-25T09:47:49Z', run_attempt=4)
        current = dict(id=101, name='github-pages-10-4', expired=False)
        for artifacts in [[], [dict(current, expired=True)],
                          [dict(id=100, name='github-pages-10-2', expired=False)],
                          [current, dict(current, id=102)]]:
            with self.subTest(artifacts=artifacts), self.assertRaises(RuntimeError):
                current_attempt_artifact(full, artifacts)

    def test_untrusted_or_failed_runs_remain_rejected(self):
        good = run(1, '2026-12-25T08:00:00Z')
        untrusted = [run(2, '2026-12-25T10:00:00Z', head_branch='other'),
                     run(3, '2026-12-25T10:00:00Z', head_repository={'full_name': 'other/repo'}),
                     run(4, '2026-12-25T10:00:00Z', event='pull_request'),
                     run(5, '2026-12-25T10:00:00Z', conclusion='failure'),
                     run(6, '2026-12-25T10:00:00Z', status='in_progress')]
        self.assertEqual(latest_full_publication(untrusted + [good], REPO), good)
        with self.assertRaises(RuntimeError):
            latest_full_publication(untrusted, REPO)


if __name__ == '__main__':
    unittest.main()
