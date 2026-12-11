"""Unit and API tests for Paytm SmartMix ML uplift engine and FastAPI handlers."""

import unittest

from main import (
    CompleteCheckoutRequest,
    OptimizeRequest,
    api_ablation,
    api_complete_checkout,
    api_optimize_checkout,
    api_soundbox_brief,
    health,
)
from ml_engine import optimize_checkout


class SmartMixTests(unittest.TestCase):
    def test_health(self):
        body = health()
        self.assertEqual(body["status"], "ok")
        self.assertEqual(body["training_samples"], 3000)

    def test_ai_on_vs_off_ablation(self):
        ai_on = optimize_checkout(
            merchant_id="m1",
            cart_value=18500,
            customer_profile_id="emi_seeker",
            ai_enabled=True,
            dpdp_consent=True,
        )
        ai_off = optimize_checkout(
            merchant_id="m1",
            cart_value=18500,
            customer_profile_id="emi_seeker",
            ai_enabled=False,
            dpdp_consent=True,
        )
        self.assertNotEqual(ai_on["rails"][0]["rail_id"], "upi_standard")
        self.assertEqual(ai_off["rails"][0]["rail_id"], "upi_standard")
        self.assertGreater(ai_on["ablation_delta"]["profit_lift_inr"], 0)

    def test_low_ticket_protects_upi(self):
        res = optimize_checkout(
            merchant_id="m2",
            cart_value=450,
            customer_profile_id="upi_saver",
            ai_enabled=True,
            dpdp_consent=True,
        )
        self.assertEqual(res["rails"][0]["rail_id"], "upi_standard")
        self.assertEqual(res["rails"][0]["effective_mdr_pct"], 0.0)

    def test_checkout_and_soundbox_endpoints(self):
        opt = api_optimize_checkout(
            OptimizeRequest(merchant_id="m1", cart_value=6800, customer_profile_id="rupay_reward")
        )
        self.assertEqual(len(opt["rails"]), 5)

        completed = api_complete_checkout(
            CompleteCheckoutRequest(
                merchant_id="m1",
                cart_value=12000,
                rail_id="no_cost_emi",
                customer_profile_id="emi_seeker",
                ai_enabled=True,
                dpdp_consent=True,
                language="hinglish",
            )
        )
        self.assertEqual(completed["status"], "SUCCESS")
        self.assertIn("Paytm par", completed["soundbox_announcement"])

        ablation = api_ablation("m1")
        self.assertGreater(ablation["lift"]["incremental_net_profit_inr"], 0)

        brief = api_soundbox_brief("m1", language="hi")
        self.assertEqual(brief["speech_lang"], "hi-IN")


if __name__ == "__main__":
    unittest.main()
