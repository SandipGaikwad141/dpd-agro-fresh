export default function PrivacyPolicyPage() {
  return (
    <div className="bg-warm-white min-h-screen py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        
        <h1 className="text-4xl font-bold text-forest-700 mb-2">Privacy Policy</h1>
        <p className="text-neutral-500 mb-10">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="prose prose-neutral prose-headings:text-forest-700 prose-a:text-forest-600 max-w-none">
          <p className="text-lg text-neutral-600 leading-relaxed mb-6">
            DPD Agro Enterprises ("we", "our", or "us") respects your privacy and is committed to protecting your business and personal data. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website, mobile applications, and services.
          </p>

          <h2 className="text-2xl font-semibold mt-10 mb-4">1. Information We Collect</h2>
          <p className="text-neutral-600 mb-4">We only collect information necessary to provide B2B wholesale services:</p>
          <ul className="list-disc pl-6 space-y-2 text-neutral-600 mb-6">
            <li><strong>Account Information:</strong> Name, business name, email address, phone number, and delivery addresses when you register.</li>
            <li><strong>Enquiry Data:</strong> Products requested, quantities, packaging preferences, and delivery timelines.</li>
            <li><strong>Communication:</strong> Messages sent via our contact form, WhatsApp links, or email.</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-10 mb-4">2. How We Use Your Information</h2>
          <p className="text-neutral-600 mb-4">Your data is strictly used to facilitate trade:</p>
          <ul className="list-disc pl-6 space-y-2 text-neutral-600 mb-6">
            <li>To generate accurate quotations and process your bulk orders.</li>
            <li>To communicate with you regarding your enquiries, order status, and logistics.</li>
            <li>To maintain a secure history of your enquiries and orders within your account.</li>
          </ul>

          <h2 className="text-2xl font-semibold mt-10 mb-4">3. Data Security</h2>
          <p className="text-neutral-600 mb-6">
            We use industry-standard security measures (including Supabase for secure database hosting and authentication) to protect your data. Row Level Security (RLS) is implemented to ensure that your private business data cannot be accessed by other customers.
          </p>

          <h2 className="text-2xl font-semibold mt-10 mb-4">4. Third-Party Services</h2>
          <p className="text-neutral-600 mb-6">
            We may use third-party services for essential business operations, such as WhatsApp (for enquiry click-to-chat links). We do not sell your personal or business data to third parties.
          </p>

          <h2 className="text-2xl font-semibold mt-10 mb-4">5. Contact Us</h2>
          <p className="text-neutral-600 mb-6">
            If you have any questions about this Privacy Policy, please contact us at <strong>sales@dpdagrofresh.com</strong> (placeholder email).
          </p>
        </div>

      </div>
    </div>
  );
}