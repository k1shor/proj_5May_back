const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);


exports.processPayment = async (req, res) => {
  try {
    const { cart_items } = req.body;

    if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    const line_items = cart_items.map((item) => {
      
      const productData = {
        name: item.title
      };

      return {
        price_data: {
          currency: "npr",
          product_data: productData,
          unit_amount: Math.round(Number(item.price * 100)),
        },
        quantity: Number(item.quantity),
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/cart`,
    });

    return res.status(200).json({
      success: true,
      url: session.url,
    });
  } catch (error) {
    console.error("Stripe Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment session creation failed",
      error: error.message,
    });
  }
};