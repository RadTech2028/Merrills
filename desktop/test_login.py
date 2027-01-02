import unittest
from unittest.mock import Mock, patch
from threading import Event
from urllib.error import HTTPError
from urllib.request import ProxyHandler, Request, build_opener

from browser import Browser, desktop_config, login_server


class Login(unittest.TestCase):
    def test_bundled_key_first_launch_and_retry(self):
        browser = Mock()
        browser.server = None
        browser.stage = ""
        browser.attempt = 0
        browser.controller.uid = ""
        key = "AIza" + "x" * 35
        site = {"apiKey": "website"}
        browser.call.side_effect = lambda method, done: done(site)
        with (
            patch.dict("os.environ", clear=True),
            patch("browser.DESKTOP_API_KEY", key),
            patch("browser.login_server", return_value=(Mock(), "http://localhost/")) as start,
            patch("browser.webbrowser.open") as launch,
        ):
            for attempt in (1, 2):
                if attempt > 1:
                    Browser.cancel_login(browser)
                Browser.google(browser)
                self.assertEqual(launch.call_count, attempt)
                self.assertTrue(start.call_args.args[0]["apiKey"] == key)
                self.assertEqual(site["apiKey"], "website")
                self.assertFalse(browser.controller.store.method_calls)

    def test_auto_finish_only_current_attempt_once(self):
        browser = Mock(stage="waiting", attempt=2, deadline=float("inf"))
        browser.controller.uid = ""
        Browser.finish(browser, 1, "stale")
        Browser.finish(browser, 2, "current")
        Browser.finish(browser, 2, "duplicate")
        browser.call.assert_called_once_with("google", "current")
        Browser.check_login(browser)
        browser.poll.assert_called_once()

    def test_separate_key(self):
        site = {"apiKey": "AIza" + "a" * 35, "projectId": "demo"}
        key = "AIza" + "b" * 35
        self.assertEqual(desktop_config(site, key)["apiKey"], key)
        self.assertNotEqual(site["apiKey"], key)
        for invalid in ("", site["apiKey"]):
            with self.assertRaises(ValueError):
                desktop_config(site, invalid)

    def test_loopback(self):
        got = []
        received = Event()

        def accept(value):
            got.append(value)
            received.set()

        srv, url = login_server({"projectId": "demo"}, accept)
        self.addCleanup(setattr, srv, "used", True)
        origin, nonce = url.split("/#")
        self.assertEqual(origin, "http://127.0.0.1:47831")
        send = build_opener(ProxyHandler({})).open
        token = b"x" * 128 + b".y.z"
        with send(url, timeout=2) as r:
            self.assertEqual(r.headers["Referrer-Policy"], "strict-origin")
            self.assertNotIn(nonce.encode(), r.read())
        for website, secret in [("https://example.com", nonce), (origin, "invalid")]:
            with self.assertRaises(HTTPError) as e:
                send(
                    Request(
                        origin + "/",
                        data=token,
                        headers={"Origin": website, "X-Session": secret},
                    ),
                    timeout=2,
                )
            with e.exception as error:
                self.assertEqual(error.code, 403)
        self.assertFalse(got)
        with send(
            Request(
                origin + "/", data=token, headers={"Origin": origin, "X-Session": nonce}
            ),
            timeout=2,
        ) as r:
            self.assertEqual(204, r.status)
        self.assertTrue(received.wait(2))
        self.assertEqual(got, [token.decode()])
        self.assertTrue(srv.used)
        srv.worker.join(timeout=1)
        self.assertFalse(srv.worker.is_alive())
