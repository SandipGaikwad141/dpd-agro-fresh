export default function TermsPage() {
  return (
    <div className="bg-warm-white min-h-screen py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-4xl font-bold text-forest-700 mb-2">Terms & Conditions</h1>
        <p className="text-neutral-500 mb-10">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="max-w-none">
          <p className="text-lg text-neutral-600 leading-relaxed mb-6">
            Welcome to DPD Agro Enterprises. By accessing our website, mobile applications, or engaging in business with us, you agree to the following terms and conditions. Please read them carefully.
          </p>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">1. B2B Wholesale Only</h2>
          <p className="text-neutral-600 mb-6">
            DPD Agro Enterprises operates strictly as a Business-to-Business (B2B) wholesale, import-export, and bulk supply business. We do not engage in retail sales to individual consumers. By placing an enquiry, you confirm that you are acting on behalf of a registered business or commercial entity.
          </p>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">2. Quotations and Pricing</h2>
          <ul className="list-disc pl-6 space-y-2 text-neutral-600 mb-6">
            <li>Prices for agricultural produce are subject to daily market fluctuations.</li>
            <li>Any quotation generated through our platform is an estimate based on the information provided and current market conditions.</li>
            <li>A quotation does not constitute a final binding contract until it is formally accepted by our sales team and an order is confirmed.</li>
            <li>Quotations are typically valid for a limited period (e.g., 7 days), after which pricing may be subject to revision.</li>
          </ul>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">3. Minimum Order Quantities (MOQ)</h2>
          <p className="text-neutral-600 mb-6">
            All products are subject to specific Minimum Order Quantities (MOQ) and packaging standards. We reserve the right to refuse or adjust orders that do not meet the required MOQ for a specific product or delivery region.
          </p>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">4. Order Confirmation and Logistics</h2>
          <ul className="list-disc pl-6 space-y-2 text-neutral-600 mb-6">
            <li>An enquiry submitted through the website or app is a request for a quote, not a confirmed order.</li>
            <li>Orders are only confirmed once our team accepts the terms, verifies availability, and finalizes the quotation.</li>
            <li>Logistics and transportation are coordinated based on the agreed terms in the final quotation. We are not liable for delays caused by third-party transport providers or force majeure events.</li>
          </ul>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">5. Perishable Goods and Returns</h2>
          <p className="text-neutral-600 mb-6">
            Given the perishable nature of fresh agricultural produce, returns are handled on a case-by-case basis. Any quality concerns must be reported immediately upon delivery (within 24 hours) with photographic evidence for our team to review.
          </p>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">6. Governing Law</h2>
          <p className="text-neutral-600 mb-6">
            These terms and conditions are governed by and construed in accordance with the laws of India. Any disputes arising out of or related to our services shall be subject to the exclusive jurisdiction of the courts in Maharashtra, India.
          </p>

          <h2 className="text-2xl font-bold text-forest-700 mt-10 mb-4">7. Contact Information</h2>
          <p className="text-neutral-600 mb-6">
            For any questions regarding these Terms & Conditions, please contact us at <strong>sales@dpdagrofresh.com</strong> (placeholder email).
          </p>
        </div>

      </div>
    </div>
  );
}