// Render this section of the AgroLink website.
const About = () => {
  return (
    <div className="site-container page-shell">
      {/* HERO SECTION */}
      <section className="max-w-6xl mx-auto mb-12 text-center">
        <h1 className="page-title mb-5">
          About AgroLink
        </h1>
        <p className="muted text-lg max-w-3xl mx-auto">
          We are building a centralized digital marketplace that directly
          connects farmers with consumers, local sellers, and delivery partners
          — eliminating middlemen and ensuring fair prices for everyone.
        </p>
      </section>

      {/* MISSION & VISION */}
      <section className="max-w-6xl mx-auto grid md:grid-cols-2 gap-5 mb-12">
        <div className="panel p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#163d2a] mb-3">
            Our Mission
          </h2>
          <p className="muted leading-relaxed">
            Our mission is to empower farmers by giving them direct access to
            markets, transparent pricing, and full control over their products.
            We aim to create a fair, efficient, and technology-driven
            agricultural ecosystem.
          </p>
        </div>

        <div className="panel p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#163d2a] mb-3">
            Our Vision
          </h2>
          <p className="muted leading-relaxed">
            We envision a future where farmers, consumers, and delivery partners
            work together on a single digital platform that promotes trust,
            sustainability, and economic growth in the agricultural sector.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-6xl mx-auto mb-12">
        <h2 className="section-title text-center mb-6">
          How It Works
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="panel p-6">
            <h3 className="font-semibold text-lg mb-2">Farmers</h3>
            <p className="muted">
              Farmers list their fresh produce, set prices, and manage orders
              directly from their dashboard.
            </p>
          </div>

          <div className="panel p-6">
            <h3 className="font-semibold text-lg mb-2">Buyers</h3>
            <p className="muted">
              Customers browse products, add items to cart, place orders, and
              check their order status.
            </p>
          </div>

          <div className="panel p-6">
            <h3 className="font-semibold text-lg mb-2">Delivery partners</h3>
            <p className="muted">
              Delivery partners accept delivery tasks, update order status, and
              ensure timely delivery of products.
            </p>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="max-w-6xl mx-auto mb-12">
        <h2 className="section-title text-center mb-6">
          Why Choose Us
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          <ul className="panel p-6 sm:p-8 space-y-4 muted">
            <li>✔ Direct farmer-to-customer connection</li>
            <li>✔ Transparent pricing</li>
            <li>✔ Secure authentication and role-based access</li>
            <li>✔ Order and delivery status</li>
          </ul>

          <ul className="panel p-6 sm:p-8 space-y-4 muted">
            <li>✔ Fair income opportunities for farmers</li>
            <li>✔ Reliable delivery system</li>
            <li>✔ Scalable and modern technology stack</li>
            <li>✔ User-friendly dashboards</li>
          </ul>
        </div>
      </section>

      {/* FOOTER NOTE */}
      <section className="max-w-6xl mx-auto text-center">
        <p className="text-gray-500">
          Built with ❤️ to support farmers and strengthen local agriculture.
        </p>
      </section>
    </div>
  );
};

export default About;
