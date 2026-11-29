
import unittest
from types import SimpleNamespace
from flask import Flask

from backend.app.api.cart import _validate_qty
from backend.app.utils import ApiError


class TestValidateQty(unittest.TestCase):

    def setUp(self):
        self.app = Flask(__name__)
        self.app.config["MAX_QTY_PER_ITEM"] = 10

    def test_P1_quantity_below_minimum(self):
        product = SimpleNamespace(stock=5, name="Milk")

        with self.app.app_context():
            with self.assertRaises(ApiError) as error:
                _validate_qty(product, 0)

        self.assertEqual(error.exception.message,
                       "Quantity must be at least 1.")

    def test_P2_quantity_exceeds_maximum(self):
        product = SimpleNamespace(stock=50, name="Milk")

        with self.app.app_context():
            with self.assertRaises(ApiError) as error:
                _validate_qty(product, 11)

        self.assertEqual(error.exception.message,
                       "You can buy at most 10 of an item per order.")

    def test_P3_product_out_of_stock(self):
        product = SimpleNamespace(stock=0, name="Milk")

        with self.app.app_context():
            with self.assertRaises(ApiError) as error:
                _validate_qty(product, 1)

        self.assertEqual(error.exception.message,
                       "Milk is out of stock.")

    def test_P4_quantity_exceeds_available_stock(self):
        product = SimpleNamespace(stock=5, name="Milk")

        with self.app.app_context():
            with self.assertRaises(ApiError) as error:
                _validate_qty(product, 8)

        self.assertEqual(error.exception.message,
                       "Only 5 units of Milk are available.")

    def test_P5_valid_quantity(self):
        product = SimpleNamespace(stock=5, name="Milk")

        with self.app.app_context():
            _validate_qty(product, 3)


if __name__ == "__main__":
    unittest.main()

