"""Unit and API tests for Paytm SmartMix ML uplift engine and FastAPI handlers."""

import unittest

from main import (
    CompleteCheckoutRequest,
    OptimizeRequest,
    api_ablation,
    api_complete_checkout,
    api_model_card,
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

        ablation = api_ablation("m1", max_mdr_cap_pct=1.5)
        self.assertGreater(ablation["lift"]["incremental_net_profit_inr"], 0)
        self.assertTrue(ablation["simulation_meta"]["model_driven"])
        self.assertIn("rule_based", ablation)
        self.assertIn("vs_rules", ablation)
        self.assertEqual(sum(ablation["ai_on"]["rail_mix_pct"].values()), 100)

        brief = api_soundbox_brief("m1", language="hi", max_mdr_cap_pct=1.5)
        self.assertEqual(brief["speech_lang"], "hi-IN")

    def test_three_way_strategy_and_mdr_cap(self):
        rules_res = api_optimize_checkout(
            OptimizeRequest(
                merchant_id="m3",
                cart_value=3000,
                customer_profile_id="upi_saver",
                strategy="rules",
                dpdp_consent=True,
            )
        )
        self.assertEqual(rules_res["strategy"], "rules")
        self.assertEqual(rules_res["rails"][0]["rail_id"], "no_cost_emi")

        capped_res = api_optimize_checkout(
            OptimizeRequest(
                merchant_id="m1",
                cart_value=18500,
                customer_profile_id="emi_seeker",
                strategy="ai",
                max_mdr_cap_pct=0.5,
                dpdp_consent=True,
            )
        )
        self.assertEqual(capped_res["rails"][0]["rail_id"], "upi_standard")
        self.assertTrue(capped_res["rails"][0]["within_mdr_cap"])

    def test_rescue_and_model_card(self):
        opt = api_optimize_checkout(
            OptimizeRequest(merchant_id="m1", cart_value=12000, customer_profile_id="emi_seeker")
        )
        self.assertGreaterEqual(len(opt["rescue_offer"]["options"]), 1)

        rescued = api_complete_checkout(
            CompleteCheckoutRequest(
                merchant_id="m1",
                cart_value=12000,
                rail_id="no_cost_emi",
                customer_profile_id="emi_seeker",
                strategy="ai",
                is_rescue=True,
                rescue_label="3-Mo No-Cost EMI",
            )
        )
        self.assertTrue(rescued["transaction"]["is_rescue"])
        self.assertIn("RESCUED", rescued["transaction"]["ai_reason"])

        card = api_model_card()
        self.assertEqual(len(card["rail_metrics"]), 5)
        self.assertGreater(card["avg_roc_auc"], 0.7)


if __name__ == "__main__":
    unittest.main()
