/* WEBAUR site configuration. This is the only file you need to edit for
   contact setup.

   CONTACT_EMAIL  — shown as a mailto fallback in the footer, on the contact
                    page and in the privacy policy. The quote form also names
                    this address as the inbox that receives submissions.
                    Leave empty to hide the address everywhere.

   WEB3FORMS_ACCESS_KEY
                    Public access key from https://web3forms.com (free).
                    The key is meant to live in frontend code; it is not a
                    secret. The contact form posts to
                    https://api.web3forms.com/submit and Web3Forms emails the
                    message to the inbox that created the key.

                    Until you replace the placeholder below, the form does not
                    send. Visitors see an error and can use the mailto link.

                    What to do:
                    1. Open https://web3forms.com and create an access key for
                       hello@webaur.com.
                    2. Open the email that arrives at hello@webaur.com and copy
                       the access key.
                    3. Paste it below, replacing YOUR_WEB3FORMS_ACCESS_KEY.
                    4. In the Web3Forms dashboard, confirm submissions are
                       delivered to hello@webaur.com.
*/
window.WEBAUR_SITE = {
  CONTACT_EMAIL: "hello@webaur.com",
  WEB3FORMS_ACCESS_KEY: "b9c1d034-459b-482f-8edb-3817844bcf72"
};
