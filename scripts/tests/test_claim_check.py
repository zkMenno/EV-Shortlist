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


if __name__ == "__main__":
    unittest.main()
