"""Tests for scripts/claim_check.py (G-75). No network: INBOX / CHATS text is canned.
Run: python3 -m unittest discover -s scripts/tests"""
import sys
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import claim_check as cc  # noqa: E402

NOW = datetime(2026, 11, 29, 1, 0, tzinfo=UTC)
SINCE = NOW - timedelta(hours=cc.HOURS)
A = "https://claude.ai/code/session_AAA"
B = "https://claude.ai/code/session_BBB"


def line(hhmm: str, who: str, msg: str, day: str = "2026-11-29") -> str:
    return f"- {day} {hhmm} UTC · from {who} · {msg}"


class InboxClaims(unittest.TestCase):
    def claims(self, lines, keys=("T-178",)):
        return cc.inbox_claims(list(keys), SINCE, lines)

    def test_live_claim_is_running(self):
        self.assertTrue(self.claims([line("00:10", A, "CLAIM T-178")]))

    def test_other_chat_mentioning_done_does_not_release(self):
        lines = [line("00:10", A, "CLAIM T-178"),
                 line("00:20", B, "T-181 done; T-178 still running"),
                 line("00:30", B, "T-182 blocked until T-178 lands")]
        self.assertTrue(self.claims(lines))

    def test_same_chat_done_releases(self):
        lines = [line("00:10", A, "CLAIM T-178"), line("00:50", A, "batch T-178 done, release 6 live")]
        self.assertFalse(self.claims(lines))

    def test_explicit_release_releases(self):
        lines = [line("00:10", A, "CLAIM T-178"), line("00:50", B, "RELEASE T-178 (chat died)")]
        self.assertFalse(self.claims(lines))

    def test_release_word_before_other_text_does_not_release(self):
        lines = [line("00:10", A, "CLAIM T-178"),
                 line("00:20", B, "DONE T-181; T-178 starts next"),
                 line("00:30", B, "Data RELEASE 6 published; T-178 still open")]
        self.assertTrue(self.claims(lines))

    def test_release_list_of_ids(self):
        lines = [line("00:10", A, "CLAIM T-180 T-182"), line("00:50", B, "DONE T-180 T-182")]
        self.assertFalse(self.claims(lines, keys=("T-182",)))

    def test_release_claim_wording_is_not_a_claim(self):
        self.assertFalse(self.claims([line("00:10", B, "RELEASE CLAIM T-178")]))

    def test_old_claim_expires(self):
        self.assertFalse(self.claims([line("09:00", A, "CLAIM T-178", day="2026-11-28")]))

    def test_id_prefix_does_not_match(self):
        self.assertFalse(self.claims([line("00:10", A, "CLAIM T-180")], keys=("T-18",)))
        self.assertFalse(self.claims([line("00:10", A, "CLAIM T-178")], keys=("T-17",)))

    def test_same_chat_partial_done_does_not_release_sibling_task(self):
        chat = "Antigravity: batch T-186 PR-280 (2026-11-30)"
        lines = [
            line("00:10", chat, "CLAIM T-186 PR-280"),
            line("00:30", chat, "DONE PR-280; starting T-186 now"),
        ]
        self.assertFalse(self.claims(lines, keys=("PR-280",)))
        self.assertTrue(self.claims(lines, keys=("T-186",)))

    def test_same_chat_prose_done_ignores_chat_title_ids(self):
        chat = "Antigravity: batch T-186 PR-280 (2026-11-30)"
        lines = [
            line("00:10", chat, "CLAIM T-186 PR-280"),
            line("00:30", chat, "PR-280 done, moving on"),
        ]
        self.assertFalse(self.claims(lines, keys=("PR-280",)))
        self.assertTrue(self.claims(lines, keys=("T-186",)))

    def test_same_chat_generic_done_releases_all_its_tasks(self):
        lines = [
            line("00:10", A, "CLAIM T-180 T-182"),
            line("00:40", A, "batch done"),
        ]
        self.assertFalse(self.claims(lines, keys=("T-180",)))
        self.assertFalse(self.claims(lines, keys=("T-182",)))

    def test_explicit_release_multi_separators_and_case(self):
        lines = [
            line("00:10", A, "CLAIM T-180 T-182 T-183"),
            line("00:40", B, "RELEASE t-180 + T-182; T-183 still active"),
        ]
        self.assertFalse(self.claims(lines, keys=("T-180",)))
        self.assertFalse(self.claims(lines, keys=("T-182",)))
        self.assertTrue(self.claims(lines, keys=("T-183",)))

    def test_coordinator_other_task_done_does_not_release_own_claim(self):
        coord = "Antigravity: COORDINATOR 2026-11-30"
        lines = [
            line("00:10", coord, "CLAIM T-190"),
            line("00:20", coord, "Processed T-186 → done"),
        ]
        self.assertTrue(self.claims(lines, keys=("T-190",)))

    def test_same_chat_done_mentioning_rule_question_or_car_id_still_releases(self):
        for msg in ("stopped, blocked on Q-090", "batch done (per G-75)", "fixed MX-30 and e-208, done"):
            lines = [line("00:10", A, "CLAIM T-180"), line("00:40", A, msg)]
            self.assertFalse(self.claims(lines, keys=("T-180",)), f"expected release for {msg!r}")

    def test_non_id_key_released_by_same_chat_explicit_done(self):
        lines = [line("00:10", A, "CLAIM re-check"), line("00:40", A, "DONE A-38")]
        self.assertFalse(self.claims(lines, keys=("re-check",)))


class ChatsRows(unittest.TestCase):
    def rows(self, chats, lines, keys=("T-180",)):
        return cc.chats_rows(list(keys), NOW, chats, lines)

    def test_todays_row_without_done_is_running(self):
        chats = f"| batch: T-180 + T-182 | web | {B} | 2026-11-28 |"
        self.assertTrue(self.rows(chats, []))

    def test_done_before_row_does_not_clear(self):
        chats = f"| batch: T-180 | web | {B} | 2026-11-28 |"
        self.assertTrue(self.rows(chats, [line("10:00", B, "batch done", day="2026-11-27")]))

    def test_done_after_row_clears(self):
        chats = f"| batch: T-180 | web | {B} | 2026-11-28 |"
        self.assertFalse(self.rows(chats, [line("00:40", B, "T-180 done")]))

    def test_coordinator_row_skipped(self):
        chats = f"| COORDINATOR (Claude, 2026-11-29) | briefs T-180 | {A} | 2026-11-29 |"
        self.assertFalse(self.rows(chats, []))

    def test_antigravity_row(self):
        chats = "| batch: T-180 | web | Antigravity: batch T-180 (2026-11-28) | 2026-11-28 |"
        self.assertTrue(self.rows(chats, []))
        done = [line("00:40", "Antigravity: batch T-180 (2026-11-28)", "T-180 done")]
        self.assertFalse(self.rows(chats, done))

    def test_multitask_chats_row_partial_done_keeps_other_running(self):
        chats = "| batch: T-186 PR-280 | web | Antigravity: batch T-186 PR-280 (2026-11-29) | 2026-11-29 |"
        partial = [line("00:40", "Antigravity: batch T-186 PR-280 (2026-11-29)", "DONE PR-280")]
        self.assertFalse(self.rows(chats, partial, keys=("PR-280",)))
        self.assertTrue(self.rows(chats, partial, keys=("T-186",)))

    def test_explicit_release_from_other_chat_clears_chats_row_for_that_id_only(self):
        chats = f"| batch: T-180 + T-182 | web | {B} | 2026-11-28 |"
        rel = [line("00:40", A, "RELEASE T-180 (reassigned)")]
        self.assertFalse(self.rows(chats, rel, keys=("T-180",)))
        self.assertTrue(self.rows(chats, rel, keys=("T-182",)))


class InboxSizeGuard(unittest.TestCase):
    def test_below_warn_returns_none(self):
        self.assertIsNone(cc.check_inbox_size("x" * (cc.INBOX_WARN_BYTES - 1)))

    def test_at_warn_returns_warning_with_rotation_hint(self):
        warn = cc.check_inbox_size("x" * cc.INBOX_WARN_BYTES)
        self.assertIsNotNone(warn)
        self.assertIn("WARNING", warn)
        self.assertIn("_archive/", warn)

    def test_at_max_raises_with_rotation_instructions(self):
        with self.assertRaises(RuntimeError) as ctx:
            cc.check_inbox_size("x" * cc.INBOX_MAX_BYTES)
        self.assertIn("_archive/", str(ctx.exception))
        self.assertIn("1 MB", str(ctx.exception))

    def test_counts_utf8_bytes_not_characters(self):
        # "€" is 3 UTF-8 bytes: 320,000 chars < INBOX_WARN_BYTES in len(), but 960,000 bytes >= INBOX_MAX_BYTES.
        with self.assertRaises(RuntimeError):
            cc.check_inbox_size("€" * 320_000)

    def test_file_on_main_rejects_omitted_content_over_1mb(self):
        orig_gh = cc.gh
        try:
            cc.gh = lambda _path: {"size": 1_050_000, "content": "", "sha": "abc"}
            with self.assertRaises(RuntimeError) as ctx:
                cc.file_on_main(cc.INBOX)
            self.assertIn("1 MB", str(ctx.exception))
            self.assertIn("_archive/", str(ctx.exception))
        finally:
            cc.gh = orig_gh

    def test_claim_refuses_when_append_crosses_max_bytes(self):
        import io
        from contextlib import redirect_stdout

        big = "x" * (cc.INBOX_MAX_BYTES - 10)
        out = io.StringIO()
        with redirect_stdout(out):
            rc = cc.claim(big, "sha123", A, ["T-190"], NOW)
        self.assertEqual(rc, 2)
        self.assertIn("1 MB", out.getvalue())
        self.assertIn("_archive/", out.getvalue())


if __name__ == "__main__":
    unittest.main()
