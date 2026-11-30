'use strict';

// U.S. estate guidance reviewed against the linked provider documentation.
const financialPolicies = [
  {
    id: 'paypal', name: 'PayPal', initials: 'P', accountType: 'Digital payments', version: 2,
    url: 'https://www.paypal.com/us/cshelp/article/how-do-i-close-the-paypal-account-of-a-deceased-relative-help220',
    topics: ['Account closure', 'Estate authority', 'Remaining balance'],
    summary: 'The authorized executor or administrator can contact PayPal’s deceased-account team through the instructions below. PayPal lists the death certificate, requester identification, proof of authority, and estate tax form among the items it reviews. Ask PayPal how any remaining balance will be handled.'
  },
  {
    id: 'venmo', name: 'Venmo', initials: 'V', accountType: 'Digital payments',
    url: 'https://help.venmo.com/cs/articles/how-to-close-the-venmo-account-of-a-deceased-relative-vhel371',
    topics: ['Account closure', 'Remaining funds', 'Crypto assets'],
    summary: 'Contact Venmo Support to start account closure. Venmo asks for a death certificate and may request identification and estate documents if the account holds money or crypto. After an agent gives you a secure upload link, use it to provide the requested documents.'
  },
  {
    id: 'chase', name: 'Chase', aliases: ['Chase Bank', 'JPMorgan Chase'], initials: 'C',
    accountType: 'Banking, credit cards, and loans',
    url: 'https://www.chase.com/personal/estate-services',
    topics: ['Death notification', 'Account closure', 'Checking and savings', 'Credit cards and loans'],
    summary: 'Notify Chase Estate Services online, by phone, or at a branch. The guide directs you to the appropriate team for deposit and card accounts, auto loans, mortgages, or investments. Chase may ask for a death certificate and identification, with additional requirements depending on the account and state.'
  },
  {
    id: 'fidelity', name: 'Fidelity', aliases: ['Fidelity Investments', 'NetBenefits'], initials: 'F',
    accountType: 'Brokerage and retirement',
    url: 'https://www.fidelity.com/wealth-management/inheritance/overview',
    topics: ['Death notification', 'Beneficiary claim', '401(k), 403(b), and 457 plans', 'Investment accounts'],
    summary: 'Use Fidelity Inheritance Services to find the route for the account type. Fidelity provides an online death notification for many accounts and directs workplace retirement plan beneficiaries to its inheritance specialists by phone. Follow the instructions for the specific plan and provide documents when Fidelity requests them.'
  },
  {
    id: 'coinbase', name: 'Coinbase', initials: 'C', accountType: 'Crypto exchange',
    url: 'https://help.coinbase.com/en/coinbase/managing-my-account/other/how-do-i-gain-access-to-a-deceased-family-members-coinbase-account',
    topics: ['Estate claim', 'Probate documents', 'Asset transfer'],
    summary: 'Use the Executor Services form linked from Coinbase Help to start an estate claim for a Coinbase account. Coinbase lists a death certificate, probate documents, the authorized person’s photo ID, and signed transfer instructions. Follow the provider’s verification steps.'
  },
  {
    id: 'bank-of-america', name: 'Bank of America', aliases: ['BofA', 'BoA'], initials: 'B',
    accountType: 'Banking and credit cards',
    url: 'https://www.bankofamerica.com/signature-services/estate-services/',
    topics: ['Death notification', 'Sole and joint accounts', 'Beneficiaries'],
    summary: 'Start with Bank of America Estate Services. Customers and noncustomers have separate online notification routes, and the bank also accepts reports by phone or at a branch. Documentation depends on the type of account, its ownership, and the state. The guide explains how the bank handles sole and joint accounts.'
  },
  {
    id: 'schwab', name: 'Charles Schwab', aliases: ['Schwab'], initials: 'S',
    accountType: 'Brokerage and retirement',
    url: 'https://www.schwab.com/life-events/losing-a-loved-one',
    topics: ['Death notification', 'Death certificate', 'Inheritance and asset transfer'],
    summary: 'Use Schwab’s death notification form or contact Estate Services. You can provide the death certificate with the initial notification if you have it. After verifying the certificate, Schwab contacts the appropriate inheritors or estate professionals about the transfer process.'
  },
  {
    id: 'robinhood', name: 'Robinhood', initials: 'R', accountType: 'Investing accounts',
    url: 'https://robinhood.com/us/en/support/articles/losing-loved-one/',
    topics: ['Estate notification', 'Death certificate', 'Requester identification'],
    summary: 'Use the Estates form on Robinhood’s support page. The initial submission asks for the death certificate, information about the account holder and requester, and requester identification. Robinhood’s estates team will contact you if it needs specific estate documents after its initial review.'
  }
].map(policy => ({category: 'Financial', color: 'mint', jurisdiction: 'U.S.', status: 'Verified', verifiedAt: '2026-11-30', ...policy}));

// Starter entries retain their unverified status until their guidance is reviewed.
const bundledPolicies = [
  { id: 'google', name: 'Google', aliases: ['Gmail', 'Google Drive', 'Google Photos', 'YouTube'], category: 'Email', initials: 'G', color: 'blue', url: 'https://support.google.com/accounts/', topics: ['Inactive account settings', 'Account closure', 'Data requests'] },
  { id: 'apple', name: 'Apple iCloud', aliases: ['Apple ID', 'Apple Account', 'iCloud Photos'], category: 'Cloud storage', initials: 'A', color: 'violet', url: 'https://support.apple.com/', topics: ['Legacy contacts', 'Data access', 'Account closure'] },
  { id: 'facebook', name: 'Facebook', category: 'Social media', initials: 'f', color: 'blue', url: 'https://www.facebook.com/help/', topics: ['Memorialization', 'Legacy contacts', 'Account removal'] },
  { id: 'microsoft', name: 'Microsoft', aliases: ['Outlook', 'Hotmail', 'OneDrive', 'Xbox'], category: 'Email', initials: 'M', color: 'peach', url: 'https://support.microsoft.com/', topics: ['Account closure', 'Data requests'] },
  { id: 'dropbox', name: 'Dropbox', category: 'Cloud storage', initials: 'D', color: 'blue', url: 'https://help.dropbox.com/', topics: ['File access', 'Account closure'] },
  { id: 'instagram', name: 'Instagram', category: 'Social media', initials: 'I', color: 'peach', url: 'https://help.instagram.com/', topics: ['Memorialization', 'Account removal'] },
  { id: 'linkedin', name: 'LinkedIn', category: 'Social media', initials: 'Li', color: 'blue', url: 'https://www.linkedin.com/help/linkedin/answer/a1336663', topics: ['Memorialization', 'Account closure'] },
  { id: 'yahoo', name: 'Yahoo Mail', category: 'Email', initials: 'Y', color: 'violet', url: 'https://help.yahoo.com/kb/account/SLN26180.html', topics: ['Account closure', 'Email records'] },
  { id: 'netflix', name: 'Netflix', category: 'Subscriptions', initials: 'N', color: 'peach', url: 'https://help.netflix.com/en', topics: ['Subscription cancellation', 'Billing history'] },
  { id: 'box', name: 'Box', category: 'Cloud storage', initials: 'B', color: 'blue', url: 'https://support.box.com/hc/en-us', topics: ['File access', 'Account closure'] },
  { id: 'pinterest', name: 'Pinterest', category: 'Social media', initials: 'P', color: 'peach', url: 'https://help.pinterest.com/en/article/deactivate-or-close-your-account', topics: ['Account removal', 'Saved boards'] },
  { id: 'proton', name: 'Proton Mail', aliases: ['ProtonMail'], category: 'Email', initials: 'P', color: 'violet', url: 'https://proton.me/support', topics: ['Email records', 'Account closure'] },
  { id: 'spotify', name: 'Spotify', category: 'Subscriptions', initials: 'S', color: 'mint', url: 'https://support.spotify.com/us/', topics: ['Subscription cancellation', 'Account closure'] },
  { id: 'x', name: 'X', aliases: ['Twitter'], category: 'Social media', initials: 'X', color: 'blue', url: 'https://help.x.com/en/rules-and-policies/contact-x-about-a-deceased-family-members-account', topics: ['Account deactivation', 'Documentation'] },
  { id: 'reddit', name: 'Reddit', category: 'Social media', initials: 'R', color: 'peach', url: 'https://support.reddithelp.com/hc/en-us', topics: ['Account closure', 'Posts and data requests'] },
  { id: 'discord', name: 'Discord', category: 'Social media', initials: 'D', color: 'violet', url: 'https://support.discord.com/hc/en-us', topics: ['Account closure', 'Server ownership'] },
  { id: 'tiktok', name: 'TikTok', category: 'Social media', initials: 'T', color: 'blue', url: 'https://support.tiktok.com/en/', topics: ['Account removal', 'Videos and data requests'] },
  ...financialPolicies
].map(policy => ({version: 1, status: 'Unverified', verifiedAt: null, ...policy}));
