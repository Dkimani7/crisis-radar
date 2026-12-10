#!/usr/bin/env python3
"""Wargames reference cases (10 Dec 2026): real incidents from any year, used to make exercises realistic.

Written to the "Wargame cases" sheet. Each case has an executive summary and a detail view: what happened, the impact
(business service, customers, financial, fines and regulatory, other), time to resolution and root cause, with two or
more sources. Topics are written as "Topic › Sub-area", several separated by " | ".

Facts come from web searches run on 10 Dec 2026 (search snippets and the pages they quote; the pages were not all
opened). Where sources disagree, the text says so. "Not stated" means the sources reviewed do not say.
Idempotent: the sheet is rewritten from this list on every run."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import update_risk_monitor as u
WB = os.path.join(os.path.dirname(__file__), '..', 'data', 'Risk-Monitor-Data.xlsx')
H = ['ID', 'Topics', 'Date', 'Headline', 'Who was impacted', 'Executive summary', 'What happened', 'Business service impact',
     'Customer impact', 'Financial impact', 'Fines and regulatory', 'Other impact', 'Time to resolution', 'Root cause',
     'Sources', 'Verification']
NS = 'Not stated in the sources reviewed'
CHK = 'Sources searched 10 Dec 2026; figures as reported, differences noted in the text'

OPS_TP, OPS_IT = 'Operational & third party › Third-party outage & failure', 'Operational & third party › IT outage'
PWR, FLOOD, FIRE, QUAKE = 'Physical events › Power outages', 'Physical events › Floods & storms', 'Physical events › Wildfires, heat & drought', 'Physical events › Earthquakes'
RUN, FUND, SUP, EMER = 'Liquidity › Deposit runs', 'Liquidity › Funding & market stress', 'Liquidity › Supervisory action & fines', 'Liquidity › Emergency support'
GFC, T23, EUR, USS, OTH = 'Resolution › Global financial crisis 2007–09', 'Resolution › 2023 banking turmoil', 'Resolution › Europe: resolutions & bail-ins', 'Resolution › US small-bank failures', 'Resolution › Other failures & licence revocations'
ELEC, TRADE, WAR = 'Geopolitics › Elections', 'Geopolitics › Trade wars & tariffs', 'Geopolitics › War, conflict & sanctions'
RANS, LEAK, INTR, AIX = 'Cyber › Ransomware & extortion', 'Cyber › Data leak & breach', 'Cyber › Intrusion, theft & DDoS', 'Cyber › AI-enabled attacks'
FRAUD, AML, COND = 'Fraud & conduct › Fraud & scams', 'Fraud & conduct › Financial crime & AML', 'Fraud & conduct › Conduct & enforcement'

def S(*pairs):
    return '\n'.join(n + ' | ' + url for n, url in pairs)

C = []
def case(topics, date, head, who, exec_, what, biz, cust, fin, reg, other, ttr, root, sources, ver=CHK):
    C.append([topics, date, head, who, exec_, what, biz, cust, fin, reg, other, ttr, root, sources, ver])

# ===================================== Operational & third party =====================================
case(OPS_TP, '2024-07-19', 'CrowdStrike: faulty security update crashes 8.5 million Windows machines worldwide (the “blue screen of death”)',
 'Airlines and airports, banks, hospitals, broadcasters and public services running CrowdStrike Falcon on Windows',
 'A routine content update to CrowdStrike’s Falcon security sensor crashed about 8.5 million Windows computers into repeated blue-screen reboots. Flights, hospitals, broadcasters and some bank services stopped. The update was pulled the same morning, but each machine had to be repaired by hand, so recovery took days.',
 'On 19 July 2024 CrowdStrike pushed a configuration file (Channel File 291) to all Windows hosts. The sensor read past the end of its input and crashed the operating system. Machines that had already received the file kept crashing on restart and needed manual fixes (safe mode, deleting the file, BitLocker recovery keys). Microsoft estimated 8.5 million devices, under 1% of Windows machines, but they sat in critical services. Linux and macOS were not affected.',
 'Windows-based front ends stopped: airline check-in and flight operations, hospital systems, TV channels (Sky News went off air), retail and some bank branch and payment systems.',
 'Thousands of flights cancelled or delayed; UK hospitals cancelled non-urgent appointments and surgery; some bank customers could not use apps or branches that day.',
 'Insurer Parametrix estimated US$5.4bn of direct losses for US Fortune 500 companies (excluding Microsoft), of which only US$0.54–1.08bn insured. Healthcare about US$1.9bn and airlines about US$860m of that. Delta said the outage cost it about US$500m.',
 'No regulatory fine found. Delta sought compensation from CrowdStrike and Microsoft through the courts. Supervisors used the event to press firms on concentration risk in critical ICT providers.',
 'A security tool, not an attacker, caused the outage. It showed how one vendor update can hit many sectors at once.',
 'CrowdStrike reverted the file the same morning; each crashed machine then needed manual repair. Most firms recovered within one to three days; Delta’s disruption ran for several days.',
 'Per CrowdStrike’s root cause analysis: the new template defined 21 input fields but the sensor code supplied 20, causing an out-of-bounds memory read. A logic error in the content validator let the faulty file pass testing, and the file went to all customers at once instead of in stages.',
 S(('CrowdStrike root cause analysis (executive summary)', 'https://crowdstrike.com/wp-content/uploads/2024/08/Executive-Summary_Root-Cause-Analysis_Channel-File-291.pdf'),
   ('TechCrunch: Microsoft says 8.5m devices affected', 'https://techcrunch.com/2024/07/20/microsoft-says-8-5m-windows-devices-were-affected-by-crowdstrike-outage/'),
   ('Fortune: Fortune 500 losses of $5.4bn (Parametrix)', 'https://fortune.com/2024/08/03/crowdstrike-outage-fortune-500-companies-5-4-billion-damages-uninsured-losses/'),
   ('TechTarget: CrowdStrike details the errors', 'https://www.techtarget.com/searchSecurity/news/366602392/CrowdStrike-details-errors-that-led-to-mass-IT-outage')))

case(OPS_TP, '2025-10-20', 'AWS us-east-1: a DynamoDB DNS failure takes down apps and UK bank logins for about 15 hours',
 'Amazon Web Services customers worldwide, including Lloyds, Halifax and Bank of Scotland customers, HMRC, Coinbase, Venmo, Slack and Snapchat',
 'An automation fault in Amazon’s main US data-centre region left the DynamoDB database without a working DNS address. Thousands of apps that depend on it failed, including UK bank logins and payment apps, for about 15 hours.',
 'From 23:48 PDT on 19 October 2025, requests to DynamoDB in us-east-1 failed because its DNS record was empty. Services built on DynamoDB, then EC2 instance launches, failed in turn. Banking, payments, government and consumer apps that run in the region were disrupted until the afternoon of 20 October.',
 'Online and mobile banking logins failed at Lloyds Banking Group brands; HMRC services had problems; crypto and payment apps (Coinbase, Venmo) were unavailable.',
 'Customers were logged out or could not log in; Coinbase told users their funds were safe while access was down.', NS,
 'No fine found. The event renewed debate in the UK and EU on designating cloud providers as critical third parties.',
 'Many firms that thought they had multi-region resilience still depended on us-east-1 for global functions.',
 'About 14.5 hours by AWS’s own timeline (23:48 PDT 19 Oct to 14:20 PDT 20 Oct); EC2 errors lasted until 13:50 PDT.',
 'Per AWS: a latent race condition in DynamoDB’s DNS management automation produced an empty DNS record for the regional endpoint, and the automation failed to repair it.',
 S(('AWS post-event summary', 'https://aws.amazon.com/message/101925/'),
   ('Yorkshire Post: UK banks and HMRC hit', 'https://www.yorkshirepost.co.uk/business/consumer/aws-outage-uk-banks-money-service-tools-internet-down-hmrc-payments-5366205'),
   ('BleepingComputer: outage caused by DNS failure', 'https://www.bleepingcomputer.com/news/technology/amazon-this-weeks-aws-outage-was-caused-by-major-dns-failure/'),
   ('ThousandEyes outage analysis', 'https://www.thousandeyes.com/blog/aws-outage-analysis-october-20-2025')))

case(OPS_TP, '2025-10-29', 'Microsoft: Azure Front Door configuration error disrupts Azure and Microsoft 365 for about 8 hours',
 'Microsoft Azure and Microsoft 365 customers worldwide',
 'An inadvertent configuration change in Microsoft’s global edge network (Azure Front Door) slipped past safety checks because of a software defect. Websites, apps and Microsoft 365 services that route through it were unavailable or slow for about eight hours until Microsoft rolled the change back.',
 'From about 15:45 UTC on 29 October 2025 Azure Front Door began failing. Microsoft 365 reported loss of some services and Outlook add-in and connectivity problems. Microsoft blocked customer configuration changes to Front Door while it rolled back to the last good configuration. It was Microsoft’s second Front Door incident that month (9 October).',
 'Customer-facing websites and apps behind Azure Front Door, and parts of Microsoft 365 (Outlook, admin portals), were unavailable or degraded.',
 'Business users lost email and collaboration tools; consumers could not reach some company websites and apps.', NS,
 'No fine found.', 'Customers were temporarily blocked from changing their own Front Door configurations.',
 'About 8 hours 20 minutes (about 15:45 UTC 29 Oct to 00:05 UTC 30 Oct); sources differ slightly on the start time.',
 'Per Microsoft’s preliminary review (as reported): an inadvertent tenant configuration change, which a defect in the deployment system allowed to bypass safety validations.',
 S(('Microsoft Azure networking blog', 'https://techcommunity.microsoft.com/blog/azurenetworkingblog/-/4479416'),
   ('ThousandEyes outage analysis', 'https://www.thousandeyes.com/blog/microsoft-azure-front-door-outage-analysis-october-29-2025'),
   ('The Register', 'https://theregister.com/2025/10/29/microsoft_azure_outage/'),
   ('InfoQ: control-plane failure', 'https://www.infoq.com/news/2025/11/azure-afd-control-plane-failure')))

case(OPS_TP, '2025-11-18', 'Cloudflare: an oversized bot-management file breaks large parts of the web for about 6 hours',
 'Websites and apps using Cloudflare, including X, ChatGPT and Shopify stores',
 'A database permissions change made a configuration file double in size. Cloudflare’s proxy software crashed when it loaded the file, so sites behind Cloudflare returned errors for about six hours. Engineers first suspected a large DDoS attack.',
 'From 11:20 UTC on 18 November 2025 Cloudflare’s network returned errors. A query that builds the Bot Management feature file started returning duplicate rows after a ClickHouse permissions change, and the file, regenerated every five minutes, kept spreading. Service recovered as Cloudflare stopped the file and pushed a good version.',
 'Sites and APIs behind Cloudflare’s proxy failed with errors, including social media, AI chatbots and online shops.',
 'Users could not reach many well-known services for several hours.', NS, 'No fine found.',
 'An unrelated outage of Cloudflare’s status page reinforced the wrong DDoS theory early on.',
 'About 5 h 46 min (11:20 to 17:06 UTC).',
 'A database permissions change caused duplicate rows; the feature file exceeded a size limit in the proxy module, which crashed instead of failing safely.',
 S(('Cloudflare post-mortem', 'https://blog.cloudflare.com/18-november-2025-outage/'),
   ('ThousandEyes outage analysis', 'https://www.thousandeyes.com/blog/cloudflare-outage-analysis-november-18-2025'),
   ('Engadget: not a cyber attack', 'https://www.engadget.com/cybersecurity/cloudflare-outage-was-not-caused-by-a-cyber-attack-053000551.html')))

case(OPS_TP, '2025-06-12', 'Google Cloud: a policy update with blank fields crashes a core service; Spotify and Cloudflare go down',
 'Google Cloud customers and services built on it, including Spotify and parts of Cloudflare',
 'A policy change with blank fields reached Google Cloud’s Service Control system, which crashed on it in every region. Google APIs failed for several hours and took down services that depend on Google Cloud, including Cloudflare’s Workers KV.',
 'At about 10:45 PDT on 12 June 2025 a policy change went into the regional tables used by Service Control. Code that had never been exercised hit the blank fields and crashed in a loop, returning 503 errors. Google found the cause within about 10 minutes and used a kill switch; most APIs recovered by about 11:30 PDT, but some regions and dependent services took hours longer.',
 'Google Cloud APIs and dependent consumer apps (Spotify, Discord and others) failed; Cloudflare services that use a Google Cloud storage dependency failed.',
 'Consumers lost access to well-known apps for several hours.', NS, 'No fine found.',
 'Cloudflare took responsibility for how it had built around a single provider.',
 'Sources differ: about 3 hours for most services, up to 7 hours for full recovery in some regions.',
 'Per Google: new code without a feature flag or error handling met a policy with blank fields; it would have been caught in staging if behind a feature flag.',
 S(('Google Cloud incident report', 'https://status.cloud.google.com/incidents/ow5i3PPK96RduMcb1SsW'),
   ('The Register: Google ignored its usual code protections', 'https://www.theregister.com/2025/06/16/google_cloud_outage_incident_report/'),
   ('TechTarget: Google Cloud and Cloudflare outages', 'https://www.techtarget.com/searchcloudcomputing/news/366626012/Google-Cloud-Cloudflare-struck-by-widespread-outages')))

case(OPS_TP + ' | ' + INTR, '2026-10-21', 'PHP2Shell: two critical PHP flaws force banks and governments to take websites offline',
 'Banks, government agencies, retailers and hospitals using PHP; in Nepal the central bank and most commercial banks',
 'Two remote-code-execution flaws in the core of PHP, the language behind most websites, were disclosed on 21 October 2026 and exploited within days. Banks and governments pulled websites and some internet banking offline to patch. No bank losses were reported.',
 'The PHP Foundation disclosed CVE-2026-109618 and CVE-2026-109619 (“PHP2Shell”) on 21 October with a security release. An exploit tool had leaked before the patch; watchTowr reported exploitation in the wild and CISA added both flaws to its Known Exploited Vulnerabilities list on 26 October. Nepal Rastra Bank took its website offline by emergency notice on 23 October and Nepali banks followed; Belgium’s foreign ministry, Finnish government sites and Orange subsidiaries also took sites offline.',
 'Public websites, loan applications and some internet banking taken offline to patch; in Nepal core and mobile banking kept running.',
 'Customers could not use bank websites or internet banking for one to several days in the worst-hit markets.',
 'No losses reported.', 'Nepal Rastra Bank emergency notice; CISA KEV listing (US federal agencies must patch).',
 'American Banker reported that US banks largely avoided early damage. One outlet says AI found the flaws (not confirmed).',
 'Days: Nabil, Sanima and Nepal Investment Mega banks were back online by 25 October after updating.',
 'Memory corruption and stale global state in PHP’s core engine, so every PHP site was exposed until patched; the exploit leaked before the fix.',
 S(('Kathmandu Post: thousands of Nepali websites offline', 'https://kathmandupost.com/science-technology/2026/10/25/php2shell-security-flaw-forces-thousands-of-nepali-websites-offline'),
   ('watchTowr: PHP2Shell exploited RCE', 'https://watchtowr.com/intelligence/php-remote-code-execution-php2shell/'),
   ('American Banker: banks dodge early damage', 'https://www.americanbanker.com/news/banks-dodge-early-damage-from-php2shell-flaws'),
   ('Evertiq: websites taken offline worldwide', 'https://evertiq.com/news/2026-10-22-websites-taken-offline-worldwide-as-operators-rush-to-patch-php-flaws')))

case(OPS_TP, '2021-07-22', 'Akamai: a DNS configuration bug knocks banks, airlines and retailers offline for about an hour',
 'Websites using Akamai’s Edge DNS, including banks, airlines and retailers',
 'A software configuration update triggered a bug in Akamai’s Edge DNS. Websites of banks, airlines and large retailers could not be reached for about an hour until Akamai rolled the change back. It was not a cyber attack.',
 'At 15:45 UTC on 22 July 2021 Akamai’s authoritative DNS began returning errors for some customers after an update that lacked load-balancing data. Akamai rolled the change back at about 16:44 UTC. A month earlier (17 June 2021) a separate Akamai Prolexic fault had taken down Australian banks including Westpac and St George.',
 'Customer websites and apps whose DNS ran on Akamai were unreachable.', 'Customers could not log in to online banking or book flights for about an hour.', NS, 'No fine found.',
 'Two Akamai incidents in five weeks showed how DNS and DDoS-protection providers are single points of failure.',
 'About one hour (15:45 to about 16:44 UTC).', 'A configuration update triggered a latent bug in Edge DNS (missing load-balancing data for some slots), not an attack.',
 S(('Akamai incident summary', 'https://www.akamai.com/blog/news/akamai-summarizes-service-disruption-resolved'),
   ('PYMNTS: banks around the world hit', 'https://www.pymnts.com/cybersecurity/2021/banks-around-the-world-hit-by-web-outage/'),
   ('The Register: Akamai Prolexic took down Australian banks (June 2021)', 'https://www.theregister.com/2021/06/17/akamai_prolexic_australia_outage/')))

case(OPS_TP + ' | ' + RANS, '2024-06-19', 'CDK Global: ransomware at a software vendor halts about 15,000 car dealerships for two weeks',
 'CDK Global and about 15,000 US and Canadian car dealerships using its dealer-management software',
 'Ransomware hit CDK Global, whose software runs sales, finance and service at about 15,000 car dealers. CDK shut its systems and dealers went back to paper for about two weeks. Blockchain analysts traced a payment of about US$25m to the attackers’ wallet; CDK did not confirm paying.',
 'CDK shut down its systems on 19 June 2024 after a ransomware attack attributed to BlackSuit, and a second attack hit as it began restoring. Dealers could not process sales, financing or repairs normally. CDK restored dealers in phases into early July.',
 'Dealers lost their core system for sales, F&I paperwork, parts and service; many reverted to manual processes.',
 'Car buyers faced delays in purchases, registrations and repairs during peak season.',
 'Reported ransom about US$25m (387 bitcoin traced on 21 June by TRM; not confirmed by CDK). Dealer losses estimated above US$1bn (single source).',
 'Several listed dealer groups disclosed the incident in filings; no fine found.',
 'Concentration: one vendor served most of the market.',
 'About two weeks; most dealers restored by early July 2024.', 'Ransomware attack on the vendor (BlackSuit); entry point not published.',
 S(('Cyberscoop: $25m ransom traced', 'https://cyberscoop.com/cdk-ransom-blacksuit-25-million/'),
   ('Bloomberg: CDK cyberattack explained', 'https://www.bloomberg.com/news/articles/2024-06-24/cdk-cyberattack-what-is-it-who-is-responsible-and-what-s-the-fallout'),
   ('TechTarget: how the CDK outage happened', 'https://www.techtarget.com/whatis/feature/The-CDK-Global-outage-Explaining-how-it-happened')))

case(OPS_IT, '2018-04-22', 'TSB: a botched IT migration locks customers out for weeks; £330m cost and £48.65m in fines',
 'TSB Bank (UK, part of Sabadell) and its 5.2 million customers',
 'TSB moved its customers to a new IT platform over one weekend in April 2018. The new system failed: customers were locked out, saw other people’s accounts and could not pay. Problems lasted for weeks, cost £330m, and regulators later fined TSB £48.65m. The chief executive resigned.',
 'After the migration weekend of 20–22 April 2018, online and mobile banking, payments and branch systems failed or behaved wrongly. Fraudsters exploited the confusion. TSB brought in extra staff, waived fees and compensated customers.',
 'Online and mobile banking, payments, branch and telephone systems failed or were unreliable for weeks.',
 'A significant proportion of 5.2 million customers affected (FCA); around 2 million reported locked out; some saw other customers’ data.',
 '£330m in total: £125m compensation, £122m extra staff, £49m fraud losses, £33.5m waived fees.',
 'FCA £29.75m and PRA £18.9m, total £48.65m (December 2022), for operational-risk and governance failures, after a 30% settlement discount.',
 'The CEO resigned; lasting reputational damage; a case study for UK operational-resilience rules.',
 'Weeks to months before normal service.', 'The regulators found weak management of the migration and of the outsourced IT provider, including planning and testing.',
 S(('FCA: TSB fined £48.65m', 'https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings'),
   ('Bank of England (PRA) news release', 'https://www.bankofengland.co.uk/news/2022/december/tsb-fined-for-operational-resilience-failings'),
   ('Computer Weekly', 'https://www.computerweekly.com/news/252528519/TSB-hit-with-huge-fine-after-IT-migration-disaster')))

case(OPS_TP, '2018-06-01', 'Visa Europe: a faulty data-centre switch fails 5.2 million card payments over about 10 hours',
 'Visa cardholders and merchants across Europe; 2.4 million failed transactions in the UK',
 'A partial failure in a switch in Visa’s UK data centre stopped the backup from taking over. About 10% of Visa transactions in Europe failed for roughly ten hours on a Friday afternoon and evening.',
 'From 14:35 on 1 June 2018 to 00:45 on 2 June, 51.2 million Visa transactions were started and 5.2 million failed. Visa compensated affected people, commissioned EY to review the incident and answered the Treasury Committee.',
 'Card acceptance failed intermittently at shops and petrol stations across Europe.', 'Payments declined; shoppers left without paying or used cash.', 'Not quantified; Visa offered compensation.',
 'Bank of England supervisory action (March 2019); the Payment Systems Regulator issued a direction on Visa’s crisis communications.',
 'Visa said the failing systems were ones it had been phasing out.',
 'About 10 hours (14:35 to 00:45); the PSR describes about six hours of failure.', 'A rare defect in a data-centre switch caused a partial failure that also stopped the backup switch from activating.',
 S(('Finextra: 5.2m payments failed during 10-hour outage', 'https://finextra.com/newsarticle/32277/visa-says-52m-payments-failed-during-10-hour-outage'),
   ('Computer Weekly: switch fault root cause', 'https://www.computerweekly.com/news/252443325/Visa-reveals-rare-datacentre-switch-fault-as-root-cause-of-June-2018-outage'),
   ('Bank of England supervisory action', 'https://www.bankofengland.co.uk/news/2019/march/boe-announces-supervisory-action-over-visa-europes-june-2018-partial-outage-incident')))

case(OPS_TP, '2022-07-08', 'Rogers (Canada): a network upgrade error cuts mobile and internet service for 12 million customers for over a day',
 'Rogers Communications’ wireless and wireline customers and the businesses and services that relied on them',
 'During an upgrade of its core network Rogers deleted a routing filter, which flooded and shut down its network. More than 12 million customers lost mobile and internet service, including connections used by payment terminals and emergency calls, for about a day.',
 'The outage began at 04:58 EDT on 8 July 2022 in phase six of a seven-phase upgrade and services were restored by about 07:00 EDT on 9 July. The regulator, CRTC, ordered an explanation and commissioned an independent review.',
 'Mobile, internet and business connectivity failed nationwide, affecting payment terminals and 911 calls.', 'More than 12 million customers without service.', NS,
 'CRTC orders and an independent assessment (Xona Partners, published 2024); Rogers implemented all its recommendations.', 'Prompted Canadian telecom resilience commitments.',
 'About 26 hours by the CRTC timestamps (other reports say 15 to over 24 hours).', 'A configuration error in distribution routers during the upgrade removed a routing filter.',
 S(('CRTC assessment of the outage', 'https://crtc.gc.ca/eng/publications/reports/xonarp2023.htm'),
   ('CBC: Rogers blames error during network update', 'https://www.cbc.ca/1.6530067')))

case(OPS_IT + ' | ' + QUAKE, '2011-03-14', 'Mizuho: donation transfers after Japan’s earthquake crash batch processing; ATMs and payrolls halted',
 'Mizuho Bank (Japan) and its customers, including companies paying salaries',
 'After the 11 March 2011 earthquake, huge volumes of donation transfers to a few accounts overloaded Mizuho’s overnight batch. Transfers, salary payments and ATMs stopped for days. The regulator issued a business improvement order and the bank’s president stepped down.',
 'On 14 and 15 March 2011 the overnight batch ended abnormally because charity accounts receiving donations were not set up to handle the volume. Backlogs of unprocessed transfers grew and ATMs and online services were suspended.',
 'Domestic transfers, payroll remittances and ATMs suspended or delayed.', 'Customers and companies could not move money or receive salaries on time in the week after the earthquake.', NS,
 'FSA business improvement order to Mizuho Bank and Mizuho Financial Group (31 May 2011).', 'The bank president left; repeat of a 2002 Mizuho system failure.',
 'About ten days to clear the backlog.', 'Donation accounts set up without the limits needed for mass transfers, plus weak failure handling and escalation (FSA).',
 S(('FSA: administrative action against Mizuho', 'https://www.fsa.go.jp/en/news/2011/20110531-1.html'),
   ('Japan Times: Mizuho gets FSA improvement order', 'https://www.japantimes.co.jp/news/2011/06/01/business/mizuho-gets-fsa-improvement-order/'),
   ('Finextra: Mizuho Bank president leaves', 'https://finextra.com/newsarticle/22579/mizuho-bank-president-leaves-over-systems-failures-major-it-overhaul-planned')))

# ===================================== Physical events =====================================
case(PWR, '2025-04-28', 'Iberian blackout: Spain and Portugal lose all power; ATMs and card payments stop',
 'The whole of mainland Spain and Portugal; banks, payments, transport and telecoms. Santander’s two home markets',
 'At 12:33 on 28 April 2025 the Spanish and Portuguese grids collapsed in seconds. Trains, traffic lights, phones, ATMs and card terminals stopped. Online and wholesale payments kept working; power returned through the night, up to about 16 hours later in some areas.',
 'A cascade of overvoltage disconnections tripped power plants across Spain and separated Iberia from France. Restoration started within hours; Spain’s transmission system was fully restored by about 04:00 on 29 April.',
 'Many ATMs and branches went offline; the Bank of Spain said TARGET, online payments and most card-processing systems worked, but in-person card use fell sharply.',
 'In-person card spending fell about 41% in affected areas (BBVA Research) or 39% nationally (CaixaBank Research); people queued for cash; banks restocked ATMs heavily on 29–30 April.',
 'One estimate puts the cost to Spain at about €400m (single source).',
 'ENTSO-E expert panel (final report 20 March 2026); investigations by Spanish authorities.', 'Showed the value of cash and offline payment fallbacks.',
 'Hours: most areas restored overnight; up to about 16 hours in some.', 'ENTSO-E: several factors; the system could not control overvoltage, which set off a chain of generation disconnections.',
 S(('ENTSO-E: 28 April 2025 blackout', 'https://www.entsoe.eu/publications/blackout/28-april-2025-iberian-blackout/'),
   ('pv magazine: ENTSO-E final report', 'https://www.pv-magazine.com/2026/03/23/entso-e-report-finds-systemic-failures-behind-2025-iberian-blackout/'),
   ('Banco de España: how we paid when the power went out', 'https://www.bde.es/wbe/en/noticias-eventos/blog/como-pagamos-cuando-todo-se-apaga-la-experiencia-del-apagon-en-espana.html'),
   ('BBVA Research: card spending on 28 April', 'https://www.bbvaresearch.com/en/publicaciones/spain-28a-a-flicker-in-consumption/'),
   ('PBS/AP: ATMs and subways knocked out', 'https://www.pbs.org/newshour/world/widespread-power-outage-in-spain-portugal-knocks-out-subway-networks-traffic-lights-atms')))

case(PWR, '2006-11-04', 'European grid splits after a line is switched off for a cruise ship; about 15 million households lose power',
 'Households and businesses across the continental European (UCTE) grid, mainly Germany, France, Italy, Belgium and Spain',
 'A planned switch-off of a high-voltage line over the river Ems in Germany, to let the cruise ship Norwegian Pearl pass, overloaded other lines. The European grid split into three islands and about 15 million households lost power.',
 'On the evening of 4 November 2006 E.ON switched off the Ems crossing. A second line then tripped, setting off a cascade that split the UCTE grid. Grid operators shed load to stabilise each island and then reconnected them.',
 'Power cut to homes, businesses and rail across several countries.', 'About 15 million households (one academic source); 23 countries were in the affected grid.', NS,
 'UCTE investigation; changes to the N-1 security rules in the UCTE operating handbook.', 'Called the most severe disturbance in UCTE history by number of operators involved.',
 'Most customers reconnected within about two hours (timing not confirmed in the sources reviewed).',
 'Human error: the control centre did not check whether losing another line would put the grid at risk before the planned switch-off.',
 S(('UCTE interim report', 'https://eepublicdownloads.entsoe.eu/clean-documents/pre2015/publications/ce/otherreports/IC-Interim-Report-20061130.pdf'),
   ('IndustryWeek: human error to blame', 'https://www.industryweek.com/operations/energy-management/article/21953258/human-error-to-blame-for-europe-blackout'),
   ('Wikipedia: 2006 European blackout', 'https://en.wikipedia.org/wiki/2006_European_blackout')))

case(PWR, '2025-02-25', 'Chile: blackout hits 14 of 16 regions and more than 90% of the population; curfew declared',
 'Most of Chile, including Santiago; Santander Chile’s market',
 'A transmission fault on a 500 kV line in northern Chile collapsed the national grid on the afternoon of 25 February 2025. More than 90% of the population lost power; the government declared a state of emergency and a night curfew. Most supply returned overnight.',
 'The blackout began at about 15:16. The grid coordinator’s final report found that ISA Interchile intervened on its protection systems without permission or notice, causing a forced disconnection that collapsed the north and south of the system. SCADA and hotline problems at Transelec slowed recovery.',
 'Metro, traffic lights, telecoms, card payments and ATMs stopped across most of the country.', 'More than 90% of the population without power; people stranded by the metro shutdown.', NS,
 'State of emergency and curfew; grid coordinator report to the SEC regulator, which pursues sanctions against the companies.', 'Sabotage ruled out by the government.',
 'About 90% of homes restored by the early hours of 26 February.', 'Unauthorised intervention by ISA Interchile on a 500 kV line, plus recovery problems at Transelec (coordinator’s final report).',
 S(('NPR: blackout leaves most of Chile in darkness', 'https://www.npr.org/2025/02/26/g-s1-50785/power-blackout-leaves-most-of-chile-in-darkness'),
   ('Al Jazeera: state of emergency', 'https://www.aljazeera.com/news/2025/2/26/chile-declares-state-of-emergency-as-blackout-plunges-country-into-darkness'),
   ('24horas: CEN says unauthorised ISA manoeuvre caused it', 'https://www.24horas.cl/actualidad/nacional/cen-revela-que-maniobra-no-autorizada-de-isa-interchile-provoco-masivo-apagon')))

case(PWR, '2019-06-16', 'Argentina and Uruguay: a transmission error blacks out about 48 million people',
 'All of Argentina except Tierra del Fuego, all of Uruguay and parts of Paraguay; Santander markets Argentina and Uruguay',
 'An operational error at Argentina’s high-voltage transmission company, Transener, set off a chain of failures that blacked out almost all of Argentina and Uruguay on a Sunday morning. About 48 million people lost power.',
 'At about 07:07 on 16 June 2019 two 500 kV lines linking hydroelectric dams to the grid failed and the system collapsed. Power returned over the day. The energy secretary blamed faulty reprogramming by Transener.',
 'Public transport, water pumping, payments and telecoms stopped across both countries.', 'About 44 million people in Argentina and 3.4 million in Uruguay without power.', NS,
 'Official inquiry; the electricity regulator moved to fine Transener.', 'Provincial elections went ahead in some provinces during the blackout.',
 'Most supply restored the same day.', 'Operational error at Transener (faulty reprogramming of protection), per the Argentine energy secretary.',
 S(('MercoPress: Argentine company admits responsibility', 'https://en.mercopress.com/2019/07/04/argentine-company-admits-responsibility-in-major-blackout-in-mercosur-countries'),
   ('KSL/AP: faulty reprogramming caused the blackout', 'https://www.ksl.com/article/46587337/argentina-faulty-reprogramming-caused-3-nation-blackout'),
   ('IEEE Spectrum', 'https://spectrum.ieee.org/energywise/energy/the-smarter-grid/transmission-failure-causes-nationwide-blackout-in-argentina')))

case(PWR, '2025-03-20', 'Heathrow: a substation fire closes Europe’s busiest airport; 1,300 flights grounded',
 'Heathrow Airport, airlines and up to 270,000 passengers',
 'A fire at the North Hyde substation late on 20 March 2025 cut one of Heathrow’s three power supplies. The airport’s internal network was not designed to switch over, so Heathrow closed for most of 21 March.',
 'A transformer bushing at National Grid’s 275 kV substation failed and caught fire. Heathrow shut down to restart its systems safely and reopened for normal operation on 22 March. NESO’s review found the fault had been detected seven years earlier and not fixed.',
 'Airport operations stopped for most of a day.', 'About 1,300 flights grounded; up to 270,000 passengers disrupted.', 'Not quantified; Heathrow considered legal action against National Grid.',
 'Ofgem opened an enforcement investigation into National Grid Electricity Transmission after the NESO review.', 'Showed hidden single points of failure in “three independent supplies”.',
 'About 1.5 days to full normal operation (reopened 22 March).', 'Moisture in a transformer bushing caused a known, unaddressed fault; Heathrow’s internal network could not lose one supply point without losing critical systems.',
 S(('NESO: final report on the North Hyde outage', 'https://www.neso.energy/national-energy-system-operator-publishes-final-report-review-north-hyde-substation-outage'),
   ('Express & Star: fire was preventable', 'https://www.expressandstar.com/uk-news/2025/07/02/substation-fire-that-shut-heathrow-airport-was-preventable-says-watchdog-report'),
   ('IET: fault left unaddressed', 'https://engx.theiet.org/b/articles/posts/heathrow-blackout-traced-to-long-standing-unaddressed-substation-fault')))

case(FLOOD, '2024-10-29', 'Valencia DANA floods: 232 deaths; €5bn paid by Spain’s catastrophe insurer',
 'Valencia province (Spain), its residents and businesses; Santander market',
 'An extreme rain storm (DANA) on 29 October 2024 caused flash floods south of Valencia city. 232 people died, tens of thousands of cars and homes were destroyed, and Spain’s public catastrophe insurer paid about €5bn in the following two months.',
 'Rain of several hundred litres per square metre in hours overwhelmed ravines; towns such as Paiporta were swamped. Businesses, industrial estates, roads and bank branches were damaged; the clean-up took months.',
 'Branches, shops and industrial estates in the flooded towns closed; transport links cut for weeks.', '232 deaths (court figure); tens of thousands of households lost homes and cars.',
 'Consorcio de Compensación de Seguros: 209,470 claims and about €4.96bn compensation by 31 December 2024.',
 'Court investigation into the regional emergency response; regional leadership changes.', 'Spain’s worst flood disaster in decades.',
 'Months for recovery; insurance payouts largely within two months.', 'Extreme cut-off low rainfall (DANA); late emergency alerts under investigation.',
 S(('Consorcio de Compensación de Seguros: Valencia floods', 'https://consorsegurosdigital.com/almacen/pdf/valencia_floods.pdf'),
   ('Guy Carpenter: October 2024 DANA floods', 'https://www.guycarp.com/insights/2024/11/october-2024-dana-floods-spain.html'),
   ('Ara: death toll raised to 232', 'https://en.ara.cat/society/the-judge-of-the-dana-raises-to-232-the-number-of-deaths-in-the-catastrophe_1_5839154.html')))

case(FLOOD, '2024-05-01', 'Rio Grande do Sul floods: 2.3 million people affected; Brazil suspends the state’s federal debt',
 'Rio Grande do Sul (Brazil), its people and businesses; Santander market',
 'Weeks of rain in late April and May 2024 flooded most of Rio Grande do Sul, including Porto Alegre. About 2.3 million people were affected and almost 700,000 displaced; damage was estimated at R$88.9bn.',
 'Rivers and Lake Guaíba rose to record levels; the airport closed for months and 94% of state economic activity was disrupted at the peak (state industry federation).',
 'Bank branches, payment infrastructure, the airport and industry shut down across the state.', '2.3 million affected, 173 deaths and 38 missing (ILO, June 2024).',
 'Economic damage R$88.9bn (about 1.3% of state GDP, IFRC); federal aid plans of about US$9.9bn; state debt to the Union suspended for three years (about R$11bn).',
 'Federal emergency measures; credit relief and guarantee funds for small businesses.', 'Up to 432,000 jobs at risk (IFRC).',
 'Months; Porto Alegre airport closed until October 2024.', 'Extreme rainfall over saturated basins.',
 S(('ILO: emergency response to the floods', 'https://www.ilo.org/resource/article/ilos-emergency-response-rio-grande-do-sul-floods'),
   ('Bloomberg: Brazil’s $9.9bn plan', 'https://www.bloomberg.com/news/articles/2024-05-09/brazil-unveils-9-9-billion-plan-to-help-victims-of-huge-floods'),
   ('IADB: lessons from the floods', 'https://www.iadb.org/en/blog/nature-climate-and-disaster-risk/building-resilience-what-lessons-did-rio-grande-do-sul-floods-leave-behind')))

case(FLOOD, '2012-10-29', 'Hurricane Sandy closes the New York Stock Exchange for two days',
 'US equity and bond markets, financial firms in Lower Manhattan',
 'Hurricane Sandy shut US stock markets for two days, 29 and 30 October 2012, the first two-day weather closure since the blizzard of 1888. Lower Manhattan lost power and many firms ran from backup sites.',
 'Exchanges, regulators and firms agreed to close rather than run with staff unable to reach offices. The NYSE reopened on 31 October with its building fully operational.',
 'Equity and options trading halted two days; bond markets closed.', 'Investors could not trade; branches and offices in the flood zone closed.', NS,
 'SEC took part in the closure decision; later reviews of business continuity.', 'Showed dependence on staff access and local power, not only on systems.',
 'Two trading days.', 'Storm surge and power loss in Lower Manhattan.',
 S(('NPR: NYSE to reopen Wednesday', 'https://www.npr.org/2012/10/30/163960661/new-york-stock-exchange-to-reopen-wednesday'),
   ('Bloomberg: NYSE shutdowns due to weather', 'https://www.bloomberg.com/news/articles/2012-11-01/nyse-shutdowns-due-to-weather-and-other-disasters')))

case(FLOOD, '2023-10-25', 'Hurricane Otis hits Acapulco as a category 5 storm; bank branches and ATMs out for weeks',
 'Acapulco and Guerrero state (Mexico), residents, hotels and banks; Santander market',
 'Otis grew from a tropical storm to category 5 in about a day and hit Acapulco on 25 October 2023 with little warning. Hotels, homes, bank branches and ATMs were wrecked; looting followed and cash access took weeks to recover.',
 'The Mexican Banks’ Association said at least 30 of 86 branches in Guerrero were damaged. One bank had 3 working ATMs in Acapulco by 31 October.',
 'Branches and ATMs destroyed or offline; cash and card payments unavailable for days.', 'Residents without cash, power or communications.',
 'Insured losses US$2.5–4.5bn (Moody’s RMS) or US$3–6bn (Verisk); overall about US$12bn (Munich Re).', 'Government urged insurers to speed up payouts.', 'Looting of branches and ATMs (MXN7.3m as of 31 October, one source).',
 'Weeks for cash access; months for the city.', 'Very rapid intensification that forecasts missed.',
 S(('Moody’s RMS: insured losses', 'https://www.moodys.com/web/en/us/insights/announcements/moodys-rms-estimates-us25-billion-to-us45-billion-in-insured-losses-from-hurricane-otis.html'),
   ('Cash Essentials: cash access after Otis', 'https://cashessentials.org/mexico-cash-access-after-hurricane-otis/'),
   ('Guy Carpenter post-event report', 'https://guycarp.com/insights/2023/11/post-event-hurricane-otis.html')))

case(FIRE, '2025-01-07', 'Los Angeles wildfires destroy more than 16,000 structures; insured losses of US$25–45bn',
 'Pacific Palisades, Malibu and Altadena (Los Angeles), residents, businesses and insurers',
 'Wind-driven fires that began on 7 January 2025 burned through Pacific Palisades and Altadena. At least 29 people died and more than 16,000 structures were destroyed, the costliest wildfire event on record for insurers.',
 'The Palisades and Eaton fires spread under Santa Ana winds. Insurers had already been pulling back from California, and the state FAIR Plan carried a large share of the losses.',
 'Businesses and branches in the burned areas destroyed or closed for months.', 'At least 29 deaths; tens of thousands displaced; 16,251 structures destroyed (UCLA Anderson).',
 'Insured losses: Verisk US$28–35bn; UCLA Anderson US$45bn within US$76–131bn total losses; later estimates US$25–30bn.', 'Investigations into the fires’ causes and utility equipment.',
 'Mortgage and insurance markets in fire zones under strain.', 'Fires contained after about three weeks; rebuilding takes years.', 'Wind-driven wildfire in dry conditions; causes under investigation.',
 S(('UCLA Anderson: economic impact', 'https://www.anderson.ucla.edu/about/centers/ucla-anderson-forecast/economic-impact-los-angeles-wildfires'),
   ('Verisk: insured losses US$28–35bn', 'https://www.verisk.com/company/newsroom/verisk-estimates-industry-insured-losses-for-the-palisades-and-eaton-fires-will-fall-between-usd-28-billion-and-usd-35-billion/'),
   ('WTW: three questions on wildfire models', 'https://www.wtwco.com/en-be/insights/2025/08/the-los-angeles-fires-three-questions-you-must-ask-about-wildfire-models')))

# ===================================== Liquidity and resolution =====================================
case(RUN + ' | ' + T23, '2023-03-09', 'Silicon Valley Bank: US$42bn withdrawn in one day and US$100bn queued for the next; closed in 48 hours',
 'Silicon Valley Bank (US), its mostly uninsured tech and venture-capital depositors',
 'After SVB announced a bond loss and a capital raise on 8 March 2023, depositors tried to pull about US$42bn the next day and queued another US$100bn for the morning after: over 80% of deposits in two days. Regulators closed the bank on 10 March and guaranteed all deposits two days later.',
 'Venture-capital firms told portfolio companies to move money; the run spread through social media and group chats and was executed through online banking. The FDIC took SVB into receivership on 10 March; on 12 March the authorities invoked the systemic-risk exception to protect all deposits.',
 'Bank closed; payroll and payments of thousands of start-ups at risk until deposits were guaranteed.', 'Depositors, mostly above the insurance limit, lost access to funds for a weekend.',
 'About US$142bn of withdrawals requested in two days, 81% of US$175bn deposits (CNBC, citing Barr).', 'FDIC receivership; Fed review of its own supervision (Barr report); executives faced lawsuits.',
 'Contagion to Signature, First Republic and Credit Suisse within weeks.', 'About 48 hours from announcement to closure.',
 'Concentrated, uninsured and connected depositors; large unrealised losses on long-dated bonds; weak risk management and supervision (Fed review).',
 S(('Federal Reserve: Barr testimony', 'https://www.federalreserve.gov/newsevents/testimony/barr20230328a.htm'),
   ('CNBC: customers tried to pull nearly all deposits in two days', 'https://www.cnbc.com/2023/03/28/svb-customers-tried-to-pull-nearly-all-deposits-in-two-days-barr-says.html'),
   ('Fortune: $42bn attempted withdrawals in one day', 'https://fortune.com/2023/03/11/silicon-valley-bank-run-42-billion-attempted-withdrawals-in-one-day/')))

case(RUN + ' | ' + T23, '2023-03-12', 'Signature Bank: deposits flee after SVB; bank closed two days later at a cost of US$2.5bn',
 'Signature Bank (New York), its commercial and crypto-industry depositors',
 'Signature Bank, with many crypto and uninsured commercial depositors, faced heavy withdrawals the day SVB failed. New York regulators closed it on 12 March 2023; Flagstar took over US$34bn of deposits.',
 'Withdrawals accelerated on Friday 10 March. The bank was closed on Sunday 12 March and run as a bridge bank; Flagstar (New York Community Bancorp) bought most deposits and US$12.9bn of loans. About US$4bn of digital-asset deposits were excluded.',
 'Bank closed and run by the FDIC as a bridge bank.', 'All depositors protected under the systemic-risk exception.',
 'Estimated cost to the Deposit Insurance Fund about US$2.5bn (FDIC).', 'NYDFS closure; FDIC receivership.', 'Crypto deposit concentration amplified the run.',
 'Closed within two days of SVB; sold within a week.', 'Uninsured, concentrated deposits and contagion from SVB.',
 S(('FDIC: Signature Bank failed bank page', 'https://www.fdic.gov/resources/resolutions/bank-failures/failed-bank-list/signature-ny.html'),
   ('FDIC: Flagstar purchase and assumption', 'https://www.fdic.gov/news/press-releases/2023/pr23021.html'),
   ('Fortune: Signature Bank closed by regulators', 'https://fortune.com/2023/03/12/nyc-based-signature-bank-fails-closed-by-regulators-fdic-treasury/')))

case(RUN + ' | ' + T23, '2023-05-01', 'First Republic Bank: deposits fall 41% in a quarter despite a US$30bn rescue deposit; seized and sold to JPMorgan',
 'First Republic Bank (US), its wealthy, largely uninsured depositors',
 'After SVB failed, First Republic lost deposits so fast that 11 large banks placed US$30bn with it. Deposits still fell 40.8% to US$104.5bn in the first quarter. Regulators seized it on 1 May 2023 and sold most of it to JPMorgan.',
 'The quarterly results on 24 April showed the outflow; the share price collapsed and outflows resumed. The FDIC ran a weekend sale.',
 'Bank continued operating under JPMorgan; no service break for customers.', 'All depositors protected.', 'Net deposit fall of about US$72bn in Q1 after the US$30bn from other banks.',
 'FDIC receivership and sale.', 'Largest failure of 2023 by assets.', 'About seven weeks from SVB to failure.',
 'Uninsured depositors and low-yielding fixed-rate mortgages that lost value as rates rose.',
 S(('CNBC: deposits tumbled 40% to $104.5bn', 'https://www.cnbc.com/2023/04/24/first-republic-says-deposits-tumbled-40percent-to-104point5-billion-in-1q-but-have-stabilized-since.html'),
   ('S&P Global: failed-bank assets hit record as First Republic falls', 'https://www.spglobal.com/market-intelligence/en/news-insights/articles/2023/5/total-failed-bank-assets-hit-new-annual-record-high-as-first-republic-falls-75479857')))

case(RUN, '2022-10-01', 'Credit Suisse: CHF 110.5bn of client assets leave in one quarter, two-thirds in October',
 'Credit Suisse (Switzerland), its wealth-management clients',
 'Amid reports about the bank’s liquidity in early October 2022, clients pulled CHF 110.5bn of assets in the fourth quarter, about two-thirds in October and about 60% of it deposits. The bank survived the quarter but never recovered.',
 'Social-media speculation about Credit Suisse’s health spread in early October 2022 before its restructuring plan. Outflows hit liquidity ratios, which fell to their lowest since 2015.',
 'Liquidity buffers drawn down; the bank kept operating.', 'Clients moved money to other banks.', 'Net asset outflows CHF 110.5bn in Q4 2022 (CHF 123.2bn for 2022); 2022 net loss CHF 7.3bn.',
 'FINMA monitoring; no action until March 2023.', 'Laid the ground for the March 2023 failure.', 'Outflows continued into March 2023.',
 'Loss of confidence after years of scandals and losses; liquidity concerns amplified by online rumours.',
 S(('Credit Suisse Q4 2022 earnings release', 'https://Credit-suisse.com/media/assets/corporate/docs/about-us/investor-relations/financial-disclosures/results/csg-earningsrelease-4q22.pdf'),
   ('CNBC: massive annual loss', 'https://www.cnbc.com/2023/02/09/credit-suisse-posts-massive-annual-loss-as-radical-restructure-gets-underway.html'),
   ('S&P Global: liquidity position falls to lowest since 2015', 'https://www.spglobal.com/market-intelligence/en/news-insights/articles/2023/2/credit-suisse-s-liquidity-position-falls-to-lowest-since-2015-as-outflows-bite-74262915')))

case(T23 + ' | ' + EMER, '2023-03-19', 'Credit Suisse taken over by UBS for CHF 3bn; CHF 16bn of AT1 bonds written to zero',
 'Credit Suisse, its shareholders and AT1 bondholders; UBS; the Swiss state',
 'After a renewed run in March 2023, the Swiss government brokered a takeover of Credit Suisse by UBS over a weekend. UBS paid CHF 3bn in shares, about CHF 16bn of AT1 bonds were wiped out, the state guaranteed CHF 9bn of losses and the SNB offered up to CHF 100bn of liquidity.',
 'Credit Suisse had drawn up to CHF 50bn of SNB emergency liquidity on 16 March. The deal was announced on 19 March using emergency law, without a shareholder vote. Writing off AT1 while shareholders received something unsettled bond markets worldwide.',
 'The bank kept operating and was merged into UBS.', 'Depositors protected.', 'CHF 3bn price; CHF 16bn AT1 written off; CHF 9bn state loss guarantee; SNB liquidity up to CHF 100bn plus emergency lines.',
 'FINMA ordered the AT1 write-down; emergency ordinance by the Federal Council; legal challenges by AT1 holders.', 'Created a single Swiss megabank; Swiss “too big to fail” rules revised.',
 'One weekend (deal announced Sunday 19 March 2023).', 'Years of losses and scandals, then outflows that drained liquidity.',
 S(('FINMA: takeover of Credit Suisse by UBS', 'https://www.finma.ch/en/news/2023/03/20230319-mm-cs-ubs/'),
   ('Swiss Federal Department of Finance: chronology', 'https://www.efd.admin.ch/dam/efd/en/finanzplatz/uebernahme-cs-ubs/chronologie-cs-ubs-en.pdf.download.pdf/cs-ubs-fdaktenblatt-chronologie.pdf'),
   ('Fortune: risky bonds now worthless', 'https://fortune.com/2023/03/19/credit-suisse-risky-bonds-now-worthless-after-takeover-by-ubs/')))

case(RUN + ' | ' + EUR, '2017-06-07', 'Banco Popular: a deposit run ends in the first SRB resolution and a sale to Santander for €1',
 'Banco Popular Español, its shareholders and subordinated bondholders; Banco Santander as buyer',
 'Banco Popular lost deposits rapidly in its final days (one report: €18bn in 10 days). On 6 June 2017 the ECB declared it failing or likely to fail for lack of liquidity; overnight the Single Resolution Board sold it to Santander for €1. Shareholders and subordinated bondholders lost everything; depositors were fully protected.',
 'The run peaked on 2 and 5 June; emergency liquidity from the Bank of Spain was not enough. Santander, the only bidder, raised €7bn of new equity to absorb Popular.',
 'Branches stayed open; Popular integrated into Santander.', 'All deposits protected; no public money used.',
 'Purchase price €1; shareholders and AT1/Tier 2 holders wiped out; Santander capital raise €7bn.',
 'First resolution under the EU BRRD/SRM; SRB later decided no compensation was due to shareholders and creditors (2020); litigation followed.',
 'Directly relevant to Santander as the acquirer.', 'Overnight: ECB decision 6 June, sale effective 7 June 2017.', 'Real-estate losses, weak capital and a liquidity run that ELA could not cover.',
 S(('SRB: Banco Popular resolution', 'https://www.srb.europa.eu/en/content/banco-popular'),
   ('ECB: Banco Popular failing or likely to fail', 'https://www.bankingsupervision.europa.eu/press/pr/date/2017/html/ssm.pr170607.en.html'),
   ('Yale Program on Financial Stability case study', 'https://newbagehot.yale.edu/node/374')))

case(RUN + ' | ' + GFC, '2007-09-14', 'Northern Rock: branch queues and an estimated £2bn withdrawn after news of Bank of England support',
 'Northern Rock (UK) and its savers',
 'When news broke that Northern Rock needed emergency support from the Bank of England, savers queued outside branches. About £2bn was withdrawn in days (press estimate). The run ended only when the Treasury guaranteed all deposits; the bank was nationalised in February 2008.',
 'Northern Rock relied on wholesale funding that dried up in August 2007. The BoE facility was announced on 14 September; queues lasted until the Treasury guarantee on 20 September.',
 'Branches overwhelmed; online banking slowed.', 'Savers queued for hours; first UK bank run since the 1860s.', 'About £2bn withdrawn (press estimate).',
 'BoE emergency liquidity; Treasury deposit guarantee; nationalised 22 February 2008.', 'Led to UK deposit-insurance reform.',
 'About six days for the run; five months to nationalisation.', 'Reliance on short-term wholesale funding to finance mortgages.',
 S(('Wikipedia: Northern Rock nationalisation', 'https://en.wikipedia.org/wiki/Nationalisation_of_Northern_Rock'),
   ('National Audit Office report', 'https://www.nao.org.uk/wp-content/uploads/2009/03/0809298es.pdf'),
   ('Channel 4: the great Northern Rock bank run', 'https://channel4.com/news/the-great-northern-rock-bank-run')))

case(RUN + ' | ' + T23, '2022-12-31', 'Silvergate: crypto clients pull US$8.1bn in a quarter after FTX collapses; the bank winds down',
 'Silvergate Bank (US) and its crypto-industry depositors',
 'After the FTX collapse in November 2022, Silvergate’s crypto clients withdrew deposits from US$11.9bn to US$3.8bn in one quarter. The bank sold US$5.2bn of securities at a loss and announced its voluntary liquidation on 8 March 2023.',
 'Outflows were covered first with wholesale funding, then forced securities sales. Silvergate repaid depositors in a supervised voluntary liquidation rather than an FDIC receivership.',
 'Crypto payment network (SEN) shut down.', 'Depositors repaid in full.', 'US$8.1bn of crypto-client deposits left in Q4 2022; losses on securities sold.',
 'Liquidation supervised by California’s regulator.', 'Contagion fears days before SVB.', 'About three months from FTX to wind-down.', 'Concentration of deposits in one volatile industry.',
 S(('S&P Global: Silvergate pursuing voluntary liquidation', 'https://www.spglobal.com/market-intelligence/en/news-insights/articles/2023/3/silvergate-pursuing-voluntary-liquidation-in-california-without-fdic-74692281'),
   ('Fox Business: Silvergate winding down', 'https://foxbusiness.com/markets/silvergate-capital-winding-down-business-voluntarily-liquidate')))

case(RUN, '2023-10-05', 'Metro Bank: a WhatsApp rumour sends customers to branches; a £925m rescue package stops the outflows',
 'Metro Bank (UK), its depositors and safe-deposit-box customers',
 'As Metro Bank’s shares fell on capital worries, a WhatsApp message told people to empty their accounts and safe-deposit boxes. Queues formed at west London branches. A £925m capital and refinancing package on 8 October stabilised deposits.',
 'Trading in the shares was halted briefly on 5 October. The bank called the messages false. Colombian investor Jaime Gilinski took control with about 53%.',
 'Branches busy; the bank kept operating.', 'Customers queued to withdraw cash and empty safe-deposit boxes.',
 'Deposit outflows rose before the package; £325m capital (£150m equity, £175m MREL) and £600m debt refinancing.', 'PRA engagement on capital; no failure.',
 'Shares fell about 75% in four months.', 'About a week from share fall to rescue.', 'Capital shortfall, refinancing needs and online rumours.',
 S(('Metro Bank Q3 2023 trading update', 'https://metrobankonline.co.uk/about-us/press-releases/news/third-quarter-2023-trading-update'),
   ('City AM: deposit outflows stabilise', 'https://www.cityam.com/?p=2074417'),
   ('Fortune: Metro Bank shares and capital', 'https://fortune.com/europe/2023/10/05/metro-bank-shares-capital-increase-solvency-vernon-hill/')))

case(SUP + ' | Fraud & conduct › Conduct & enforcement', '2019-11-26', 'Citigroup UK: the PRA fines about £44m for weak controls over capital and liquidity reporting',
 'Citigroup Global Markets Ltd, Citibank N.A. London branch and Citibank Europe plc UK branch',
 'The PRA fined three Citi UK entities about £43.9m, then its largest fine, for weak governance and controls behind their regulatory returns, including capital and liquidity reporting. The PRA said Citi stayed in surplus to its capital and liquidity requirements at all times. This is a reporting-controls case, not a liquidity shortfall.',
 'The PRA found the failings lasted a long time. Citi settled and got a 30% discount on the fine.',
 'No service disruption reported.', 'No direct customer impact reported.', 'Fine of about £43.9m after a 30% settlement discount.',
 'PRA final notice and fine; remediation of regulatory-reporting controls.', 'Reputational: the largest PRA fine to that date.',
 NS, 'Weak governance and controls over the data behind capital and liquidity returns (PRA).',
 S(('Bank of England: PRA fines Citigroup UK operations £44m', 'https://www.bankofengland.co.uk/news/2019/november/pra-fines-citigroups-uk-operations-44-million-for-failings'),
   ('PRA decision notice', 'https://www.bankofengland.co.uk/-/media/boe/files/news/2019/november/pra-decision-notice-citigroup.pdf'),
   ('Irish Times: Bank of England fines Citi £44m', 'https://www.irishtimes.com/business/financial-services/bank-of-england-fines-citi-44m-over-reporting-failures-1.4095442')))

case(RUN + ' | ' + EUR + ' | ' + WAR, '2022-02-27', 'Sberbank Europe: deposits flee after Russia invades Ukraine; the ECB declares it failing within days',
 'Sberbank Europe AG (Austria) and its subsidiaries in Croatia and Slovenia',
 'In the days after Russia invaded Ukraine, depositors pulled money from Sberbank’s European banks. The parent in Moscow could not help, and on 27 February 2022 the ECB found the group failing or likely to fail. The SRB imposed a moratorium, then sold the Croatian and Slovenian banks.',
 'Outflows rose sharply from 21 to 25 February 2022 (ECB assessment). On 25 February Sberbank of Russia said it could not provide support. The SRB adopted resolution schemes for the subsidiaries on 1 March; the Austrian parent went into national insolvency.',
 'Moratorium on payments for a day; subsidiaries resumed under new owners.', 'Insured depositors protected; Austrian deposit guarantee paid out.', NS,
 'ECB failing-or-likely-to-fail decision; SRB moratorium and resolution schemes; sanctions context.', 'Sanctions turned a solvent bank into a failing one in days.',
 'Four days from invasion to failure decision; subsidiaries sold within days.', 'Reputational and sanctions-driven run; parent could not support.',
 S(('ECB: failing-or-likely-to-fail assessment', 'https://www.bankingsupervision.europa.eu/ecb/pub/pdf/ssm.FOLTF_assessment_of_Sberbank_Europe_AG~144fd77e46.en.pdf'),
   ('SRB: subsidiaries resume operations after being sold', 'https://www.srb.europa.eu/en/content/sberbank-europe-ag-croatian-and-slovenian-subsidiaries-resume-operations-after-being-sold')))

case(RUN + ' | ' + ELEC, '2015-06-28', 'Greece: a snap referendum triggers a bank holiday, €60-a-day ATM limits and capital controls',
 'Greek banks and depositors',
 'After the government called a referendum on creditors’ terms, deposits flowed out and the ECB capped emergency liquidity. Greece closed its banks on 28 June 2015 and limited ATM withdrawals to €60 a day. Banks reopened three weeks later; capital controls lasted until 2019.',
 'Queues formed at ATMs the weekend the referendum was called. Banks stayed closed until 20 July. Deposits stabilised only by late 2015.',
 'Banks closed for three weeks; transfers abroad blocked.', '€60 a day ATM limit per card; foreign cards exempt.', NS,
 'Capital controls by law; ELA ceiling frozen by the ECB.', 'Controls fully lifted only in September 2019.',
 'Three weeks of bank holiday; four years of capital controls.', 'Political brinkmanship with creditors and loss of confidence in the euro membership.',
 S(('Fortune: capital controls and bank holiday', 'https://fortune.com/2015/06/28/greece-capital-controls-bank-holiday-ecb/'),
   ('Yale: bank holidays and fund suspensions', 'https://newbagehot.yale.edu/node/441'),
   ('TIME: Greece bank shutdown', 'https://time.com/3949353/greece-bank-shutdown-eu/')))

case(FUND, '2022-09-23', 'UK gilt crisis: pension funds face collateral calls; the Bank of England pledges up to £65bn',
 'UK defined-benefit pension funds using liability-driven investment (LDI), gilt markets and banks as counterparties',
 'The government’s mini-budget sent long gilt yields up at a record pace. LDI funds faced margin calls and dumped gilts, pushing yields higher still. The Bank of England stepped in on 28 September 2022 with up to £65bn of purchases, in the end buying £19.3bn.',
 'Between 23 September and 14 October LDI funds sold more than £36bn of gilts. Many pooled funds risked negative net asset value. The BoE intervention cut 30-year yields by over 100 bp in a day.',
 'Market dysfunction in gilts; mortgage products withdrawn.', 'Pension schemes and mortgage borrowers affected.', 'BoE bought £19.3bn; LDI net sales above £36bn.',
 'Regulators later set minimum resilience buffers for LDI funds.', 'The prime minister resigned within weeks.', 'About three weeks (28 Sep to 14 Oct 2022).', 'Leverage in LDI funds met a sudden rise in yields.',
 S(('Bank of England: gilt market operation', 'https://www.bankofengland.co.uk/news/2022/september/bank-of-england-announces-gilt-market-operation'),
   ('Bank of England: anatomy of the 2022 gilt crisis', 'https://www.bankofengland.co.uk/-/media/boe/files/working-paper/2023/an-anatomy-of-the-2022-gilt-market-crisis.pdf')))

case(OTH + ' | ' + EMER, '2025-11-18', 'Banco Master liquidated by Brazil’s central bank; deposit guarantor faces its largest payout (about R$41bn)',
 'Banco Master and group companies (Brazil), about 1.6 million creditors, the deposit guarantor FGC',
 'Brazil’s central bank put Banco Master and three group companies into extrajudicial liquidation on 18 November 2025. The deposit guarantee fund (FGC) estimated about R$41bn of covered claims for 1.6 million creditors, its largest payout. Payments began in January 2026.',
 'Master had grown fast by selling high-yield CDBs backed by the FGC guarantee. The FGC had already given liquidity support months earlier. Disputes between the central bank, the audit court and the supreme court delayed payouts.',
 'Bank closed; Mastercard suspended its cards (Will Bank, January 2026).', 'Creditors waited about two months for guaranteed payouts.', 'About R$41bn of FGC guarantees (Reuters: R$40.6bn paid out).',
 'Extrajudicial liquidation; police investigation.', 'A third of the FGC’s resources used.', 'About two months to first payouts.', 'Aggressive deposit gathering on the back of the guarantee; asset quality and investigations.',
 S(('Migalhas: central bank decrees liquidation', 'https://www.migalhas.com.br/quentes/444659/banco-central-decreta-liquidacao-extrajudicial-do-banco-master'),
   ('InfoMoney: FGC statement', 'https://www.infomoney.com.br/onde-investir/fgc-aguarda-liquidante-master-inicio-pagamentos-garantias-comunicado/'),
   ('The Star/Reuters: Will Bank liquidated, Mastercard suspends cards', 'https://www.thestar.com.my/tech/tech-news/2026/01/21/brazil-central-bank-liquidates-banco-master039s-will-as-mastercard-suspends-cards')))

case(GFC, '2008-09-15', 'Lehman Brothers files for bankruptcy with US$639bn of assets, the largest in US history',
 'Lehman Brothers, its counterparties, clients and creditors worldwide',
 'Lehman Brothers filed for Chapter 11 on 15 September 2008 after no buyer or public rescue was found. It was the largest bankruptcy in US history and froze funding markets worldwide.',
 'The same weekend Bank of America agreed to buy Merrill Lynch. Barclays bought Lehman’s North American business days later. Money-market funds broke the buck and interbank lending seized up.',
 'Prime brokerage client assets frozen; derivatives closed out.', 'Clients and investors lost access to assets for years.', 'US$639bn assets, about US$613bn debts.',
 'Bankruptcy proceedings lasting more than a decade.', 'Triggered the most acute phase of the global financial crisis.', 'Overnight; the estate took over a decade to wind up.',
 'High leverage, real-estate losses and dependence on short-term funding.',
 S(('History.com: Lehman Brothers collapses', 'https://www.history.com/this-day-in-history/september-15/lehman-brothers-collapses'),
   ('Britannica: bankruptcy of Lehman Brothers', 'https://www.britannica.com/print/article/2208103')))

case(GFC, '2008-09-25', 'Washington Mutual seized and sold to JPMorgan: the largest US bank failure (US$307bn of assets)',
 'Washington Mutual (US), its depositors and bondholders',
 'US regulators seized Washington Mutual on 25 September 2008 and sold its banking operations to JPMorgan Chase for US$1.9bn the same night. With US$307bn of assets it remains the largest bank failure in US history. Depositors were protected; shareholders and bondholders lost out.',
 'WaMu had suffered heavy deposit withdrawals in the days before as mortgage losses mounted (amounts not confirmed in the sources reviewed). JPMorgan wrote down the loan book by about US$31bn.',
 'Branches reopened as normal under JPMorgan.', 'Depositors protected; US$188bn of deposits transferred.', 'Sale price US$1.9bn; about US$31bn loan write-down by JPMorgan.',
 'OTS closure, FDIC receivership.', 'Shareholders and holding-company creditors wiped out.', 'Overnight sale.', 'Subprime and option-ARM mortgage losses.',
 S(('CNN Money: JPMorgan buys WaMu', 'https://money.cnn.com/2008/09/25/news/companies/JPM_WaMu/index.htm'),
   ('PBS: WaMu biggest bank failure', 'https://www.pbs.org/newshour/economy/business-july-dec08-wamu_09-26')))

case(GFC, '2008-10-13', 'RBS: the UK injects £45.5bn and ends up owning about 84%; a £24.1bn loss for 2008',
 'Royal Bank of Scotland, UK taxpayers',
 'Days from running out of money in October 2008, RBS received the largest bank bailout in the UK: £45.5bn between October 2008 and December 2009, leaving the state with about 84%. RBS reported a £24.1bn loss for 2008. The state sold its last shares only in 2025 at a large loss.',
 'The rescue was part of the October 2008 UK bank recapitalisation; RBS had bought ABN AMRO at the top of the market.',
 'The bank kept operating with state support.', 'Depositors protected.', '£45.5bn injected; the Treasury recorded losses on later share sales (£10.5bn on one 2015 sale).',
 'FSA report on the failure; executives criticised; bonus restrictions.', 'Long state ownership; rebranded as NatWest Group.', 'Rescue over a weekend; state ownership for about 17 years.',
 'Excessive leverage, poor-quality assets and the ABN AMRO acquisition.',
 S(('FCA: the FSA report on RBS', 'https://www.fca.org.uk/your-fca/documents/fsa-rbs'),
   ('NatWest Group: UK Government ownership', 'https://investors.natwestgroup.com/share-data/equity-ownership-statistics'),
   ('ONS: UK government interventions in the financial sector', 'https://www.ons.gov.uk/methodology/methodologicalpublications/specificmethodology/economy/articles/ukgovernmentinterventionsinthefinancialsector2007to2016')))

case(EUR, '2013-03-25', 'Cyprus: banks closed for 12 days; Laiki resolved and uninsured Bank of Cyprus deposits converted into shares',
 'Laiki Bank, Bank of Cyprus, their depositors; the Cypriot economy',
 'Cyprus shut its banks from 16 to 28 March 2013 while it negotiated a rescue. Laiki was resolved; insured deposits moved to Bank of Cyprus, which was recapitalised by converting deposits above €100,000. Capital controls followed and lasted two years.',
 'A first plan to tax all deposits, including insured ones, was rejected by parliament on 19 March. The final deal bailed in uninsured depositors instead (about €3.8bn at Bank of Cyprus, about 20,000 depositors).',
 'Banks closed nearly two weeks; card and cash limits after reopening.', 'Uninsured depositors lost a large share of balances above €100,000.', 'About €3.8bn of deposits converted at Bank of Cyprus.',
 'Troika programme; resolution of Laiki; capital controls (cash limits until March 2014, all controls lifted April 2015).', 'First euro-area depositor bail-in.',
 'About two weeks for the bank holiday; two years of controls.', 'Large exposures to Greek debt and an oversized banking sector.',
 S(('Yale: Cyprus Laiki and Bank of Cyprus restructuring', 'https://newbagehot.yale.edu/docs/cyprus-laiki-bank-and-bank-cyprus-restructuring-2013'),
   ('CEPR/VoxEU: bank bail-ins, lessons from Cyprus', 'https://cepr.org/article/bank-bail-ins-lessons-cypriot-crisis'),
   ('ESM: crisis in Cyprus', 'https://www.esm.europa.eu/publications/safeguarding-euro/crisis-cyprus-no-negotiating-power-no-credibility')))

case(USS + ' | ' + FRAUD, '2023-07-28', 'Heartland Tri-State Bank: the CEO wires US$47m to crypto scammers and the bank fails',
 'Heartland Tri-State Bank (Elkhart, Kansas), its investors and the FDIC',
 'The bank’s chief executive, caught in a “pig butchering” crypto scam, sent about US$47.1m of the bank’s money to wallets controlled by the scammers in a series of wires. The bank was closed on 28 July 2023. He was sentenced to 24 years.',
 'Transfers ran over 2023 until the bank could not cover them. Kansas closed the bank and the FDIC took it over; Dream First Bank assumed deposits.',
 'Bank closed and sold.', 'Depositors protected.', 'FDIC absorbed about US$47.1m loss; investors lost US$9m; FBI recovered US$8m.',
 'Bank closure; CEO sentenced to 293 months (August 2024).', 'A single insider bypassed controls.', 'Months of transfers; closed over a weekend.', 'Insider fraud through social-engineering scam; weak controls over wires.',
 S(('US DoJ: former CEO of failed bank sentenced', 'https://www.justice.gov/usao-ks/pr/former-ceo-failed-bank-sentenced-prison'),
   ('NBC News: pig-butchering scam wrecks Kansas bank', 'https://www.nbcnews.com/business/business-news/cryptocurrency-pig-butchering-scam-wrecks-kansas-bank-sends-ex-ceo-pri-rcna167642')))

case(USS, '2024-04-26', 'Republic First Bank (Philadelphia) fails with about US$6bn of assets; Fulton Bank takes over',
 'Republic First Bank (Republic Bank), Philadelphia, and its depositors',
 'Pennsylvania regulators closed Republic First Bank on 26 April 2024, the first US bank failure of 2024. Fulton Bank took over its deposits and most assets. The bank had been weakened by losses on bonds and mortgages as rates rose and by failed recapitalisation attempts.',
 'The bank had delayed financial filings and had a long dispute among shareholders over a capital raise.',
 'Branches reopened as Fulton Bank.', 'Depositors protected.', 'About US$6bn of assets.', 'FDIC receivership.', 'Same rate-driven weakness as 2023 failures.', 'Closed on a Friday, reopened Monday under Fulton.', 'Unrealised losses as rates rose; capital raise failed.',
 S(('Bankrate: list of failed banks', 'https://www.bankrate.com/banking/list-of-failed-banks/'),
   ('AOL: largest bank failures', 'https://www.aol.com/finance/8-largest-bank-failures-us-002529881.html')))

case(USS, '2023-11-03', 'Citizens Bank (Sac City, Iowa) fails; Iowa Trust & Savings Bank takes over',
 'Citizens Bank, Sac City, Iowa, and its depositors',
 'Iowa regulators closed Citizens Bank on 3 November 2023, the fifth US bank failure of 2023. Iowa Trust & Savings Bank assumed its deposits. A small community bank with problem loans, not a run.',
 'The closure followed losses on loans; the FDIC arranged the sale over a weekend.', 'Branches reopened under the acquirer.', 'Depositors protected.', NS, 'FDIC receivership.', NS, 'Over a weekend.', 'Credit losses at a small bank.',
 S(('Yahoo Finance: failed banks list', 'https://finance.yahoo.com/personal-finance/banking/article/failed-banks-list-225511842.html'),
   ('FDIC: 2023 bank failures in brief', 'https://www.fdic.gov/resources/resolutions/bank-failures/in-brief/2023')))

case(USS, '2025-06-27', 'Santa Anna National Bank (Texas) fails',
 'Santa Anna National Bank, Santa Anna, Texas, and its depositors',
 'Regulators closed Santa Anna National Bank on 27 June 2025, one of a run of small US bank failures since 2023. The FDIC handled the depositors.',
 'Small community bank failure; details of the cause are limited in the sources reviewed.', NS, 'Insured depositors protected.', NS, 'FDIC receivership.', NS, NS, NS,
 S(('Bankrate: list of failed banks', 'https://www.bankrate.com/banking/list-of-failed-banks/'),
   ('American Banker: most recent bank failures', 'https://www.americanbanker.com/list/15-most-recent-bank-failures')))

# ===================================== Geopolitics =====================================
case(ELEC, '2016-06-24', 'Brexit referendum: the pound falls to a 31-year low and UK bank shares plunge',
 'UK banks and markets, sterling, EU–UK business',
 'The UK voted to leave the EU on 23 June 2016, against market expectations. On 24 June the pound fell about 9% against the dollar to its lowest since 1985 and UK bank shares plunged; the Bank of England said it stood ready to provide £250bn of liquidity.',
 'The FTSE 100 fell nearly 9% at the open before recovering to −3.2%. The BoE later eased capital buffers to support lending.',
 'Banks activated contingency plans; later relocated EU activities.', 'Travellers and importers hit by the weaker pound.', 'Large falls in bank share prices; sterling down about 9–10% in a day.',
 'BoE liquidity offer and later countercyclical buffer cut; years of Brexit planning by supervisors.', 'Long uncertainty over market access and passporting.',
 'Markets steadied within days; the exit process took until 2020.', 'An election outcome markets had not priced.',
 S(('Bank of England: governor’s statement after the referendum', 'https://www.bankofengland.co.uk/news/2016/june/statement-from-the-governor-of-the-boe-following-the-eu-referendum-result'),
   ('Bank of England Quarterly Bulletin: markets and operations', 'https://www.bankofengland.co.uk/quarterly-bulletin/2016/q2/markets-and-operations-2016-q2'),
   ('Fortune: central banks on alert', 'https://fortune.com/2016/06/24/central-banks-on-alert-as-brexit-vote-hammers-markets/')))

case(ELEC, '2019-08-12', 'Argentina primary shock: the peso and stocks crash after Macri’s heavy defeat',
 'Argentine markets, banks and savers; Santander Argentina',
 'In the 11 August 2019 primaries (PASO), the opposition led by Alberto Fernández beat President Macri by about 15 points. The next day the peso fell 15–19% at the close and the Merval index about 38% in pesos (48% in dollars). Capital controls followed weeks later.',
 'Investors feared a renegotiation of the US$57bn IMF loan. Dollar deposits started to leave banks.',
 'Bank shares collapsed; dollar deposits fell.', 'Savers rushed to buy dollars.', 'Merval −38% in pesos in one day.',
 'Currency controls reimposed in September 2019 (not covered in the sources reviewed).', 'Shows how a primary can move markets like a final vote.',
 'One day for the crash; months of instability.', 'An election result far from what polls and markets expected.',
 S(('NPR: markets in Argentina plunge', 'https://www.npr.org/2019/08/13/750707125/markets-in-argentina-plunge-after-poor-primary-showing-for-incumbent-president'),
   ('Al Jazeera: peso plunges after voters punish Macri', 'https://www.aljazeera.com/amp/economy/2019/8/12/argentina-peso-plunges-after-voters-punish-macri-at-polls'),
   ('Euronews/Reuters', 'https://www.euronews.com/2019/08/12/argentina-opposition-on-way-to-defeating-macri-in-primary-after-major-upset')))

case(TRADE, '2018-07-06', 'US–China trade war: tariffs on US$250bn of Chinese goods and retaliation, until the 2020 “phase one” deal',
 'US and Chinese exporters and importers, supply chains, banks’ trade-finance clients',
 'From July 2018 the US imposed Section 301 tariffs on Chinese goods in tranches covering US$250bn a year of trade, and China retaliated. The average US tariff on China rose from 3% to over 19%. A “phase one” deal in January 2020 paused escalation but left most tariffs in place.',
 'Escalation through 2018–19 hit markets each time a new tranche was announced. The deal committed China to buy more US goods.',
 'Trade-finance and corporate clients faced cost shocks and supply-chain changes.', NS, 'Tariffs on US$250bn of annual trade remained after the deal.',
 'USTR Section 301 actions and reviews (latest 2024).', 'Long-lasting shift in supply chains.', 'About 18 months to the phase one deal; tariffs still in place years later.', 'US claims of forced technology transfer and IP theft.',
 S(('USTR: phase one agreement fact sheet', 'https://ustr.gov/sites/default/files/files/agreements/phase%20one%20agreement/US_China_Agreement_Fact_Sheet.pdf'),
   ('PIIE working paper (Bown)', 'https://www.piie.com/sites/default/files/documents/wp21-2.pdf')))

case(TRADE, '2025-04-02', '“Liberation Day” tariffs: US stocks fall about 12% in four days; most tariffs paused on 9 April, China’s raised to 145%',
 'Global markets, exporters to the US, banks’ corporate clients',
 'On 2 April 2025 the US announced sweeping “reciprocal” tariffs on almost all trading partners. The S&P 500 fell about 12% in four days. On 9 April most were paused for 90 days at 10%, and the S&P 500 jumped 9.5%, but tariffs on China rose to a cumulative 145%.',
 'Bond markets also sold off. China retaliated with tariffs of up to 125%. A US–China truce in May reduced rates temporarily.',
 'Trading desks saw record volumes; corporate clients reassessed supply chains.', NS, 'Trillions of dollars of market value lost and regained within weeks.',
 'No fines; tariff orders contested in US courts.', 'Biggest one-day S&P gain since 2008 on the pause.', 'One week from announcement to pause.', 'Policy shock in trade.',
 S(('PBS: stocks shoot up after the pause', 'https://www.pbs.org/newshour/economy/u-s-stocks-shoot-to-historic-gains-after-trump-pauses-most-of-his-tariffs'),
   ('Fortune: tariffs, 90-day pause and China', 'https://fortune.com/2025/04/09/trump-tariffs-90-day-pause-china-trade-war-bessent-treasury-universal-stock-market-rebound/')))

case(TRADE, '2025-07-27', 'US–EU tariff standoff ends in a 15% deal after a threatened 30% rate',
 'EU exporters to the US (cars, machinery, pharmaceuticals), Santander’s European corporate clients',
 'After months of threats, including a 30% tariff from 1 August, the US and EU agreed at Turnberry on 27 July 2025 a 15% tariff on most EU goods. Steel and aluminium stayed at 50%. The EU pledged energy purchases and investment.',
 'The EU had prepared retaliation lists. Many in Europe saw the deal as one-sided.',
 'Exporters faced higher costs; banks assessed client exposure.', NS, 'EU pledged about US$750bn of US energy purchases and US$600bn of investment.', NS,
 'Kept transatlantic trade tension high.', 'About four months of escalation (April to July 2025).', 'US tariff policy.',
 S(('NPR: Trump sets EU tariff at 15%', 'https://www.npr.org/2025/07/27/nx-s1-5481246/trump-tariffs-european-union'),
   ('Al Jazeera: US and EU agree 15%', 'https://www.aljazeera.com/economy/2025/7/27/us-and-eu-agree-on-trade-tariffs-to-avert-economic-standoff')))

case(WAR, '2022-02-28', 'Russia invades Ukraine: central bank reserves frozen and seven banks cut from SWIFT',
 'Russian banks and their counterparties; Western banks with Russian exposure; payments and sanctions teams',
 'After the invasion on 24 February 2022, the EU, US, UK and Canada froze the Bank of Russia’s foreign reserves (about half of US$630–640bn) and the EU removed seven Russian banks from SWIFT from 12 March. Banks had to screen and block payments overnight.',
 'Sanctions were extended in packages through 2022–26. Banks wound down Russian business; Sberbank Europe failed within days.',
 'Payments to and from sanctioned banks blocked; trade finance stopped.', 'Clients with Russian links frozen out.', 'About half of Russia’s reserves frozen.',
 'Sanctions breaches carry heavy penalties; supervisors demanded sanctions-screening assurance.', 'Energy price shock in Europe.', 'Ongoing since 2022.', 'War.',
 S(('EP Think Tank: cutting Russian banks off from SWIFT', 'https://epthinktank.eu/2022/03/04/russias-war-on-ukraine-cutting-certain-russian-banks-off-from-swift/'),
   ('Atlantic Council: global sanctions dashboard', 'https://www.atlanticcouncil.org/blogs/econographics/global-sanctions-dashboard-special-russia-edition/'),
   ('Deutsche Bank flow: sanctions and payments', 'https://flow.db.com/topics/cash-management/how-sanctions-against-russia-affect-payments-and-fx')))

# ===================================== Cyber and fraud =====================================
case(INTR + ' | ' + FRAUD, '2016-02-04', 'Bangladesh Bank: hackers use SWIFT to steal US$81m; a spelling mistake stops US$850m more',
 'Bangladesh Bank, the New York Fed, RCBC (Philippines)',
 'Hackers inside Bangladesh Bank sent 35 fraudulent SWIFT payment orders to the New York Fed. Five went through: US$81m to the Philippines and US$20m to Sri Lanka. Thirty more, worth US$850m, were blocked, partly because of a misspelled name. Only about US$18m of the US$81m had been recovered by 2018.',
 'The orders were sent over a weekend when offices in Dhaka, New York and Manila were closed on different days. Money went through RCBC accounts into casinos.',
 'SWIFT messaging used against the bank; no outage.', NS, 'US$101m stolen; about US$18m of the Philippine part recovered by 2018.',
 'Philippine central bank fined RCBC a record P1bn (about US$21m); SWIFT launched its customer security programme.', 'Attributed to North Korea’s Lazarus group.',
 'Years of litigation; most funds not recovered.', 'Compromised SWIFT terminals and weak controls at the bank.',
 S(('Wikipedia: Bangladesh Bank robbery', 'https://en.wikipedia.org/wiki/Bangladesh_Bank_robbery'),
   ('VOA: Manila fines bank record $21m', 'https://www.voanews.com/a/philippines-bangladesh-bank-hack/3451478.html'),
   ('Fortune: the Fed cyber heist', 'https://fortune.com/2016/08/18/fed-cyber-heist')))

case(RANS, '2023-11-08', 'ICBC Financial Services: ransomware disrupts US Treasury trades; the unit briefly owes BNY Mellon US$9bn',
 'ICBC’s US broker-dealer and its counterparties in the US Treasury market',
 'LockBit ransomware hit the US arm of the world’s largest bank. It could not settle Treasury and repo trades for clients, leaving it temporarily owing BNY Mellon US$9bn, far more than its capital. Some trades were settled by carrying details across Manhattan on a USB stick.',
 'ICBC disconnected affected systems and settled trades manually. LockBit claimed a ransom was paid; ICBC did not confirm.',
 'Settlement of Treasury and repo trades disrupted for days.', 'Counterparties faced failed trades.', 'Temporary US$9bn exposure to BNY Mellon; ransom unconfirmed.',
 'Treasury and regulators monitored market impact; no fine found.', 'Showed how a single broker-dealer can strain a core market.',
 'Days to restore normal settlement.', 'LockBit ransomware; reportedly via an unpatched Citrix vulnerability (not confirmed in the sources reviewed).',
 S(('Bloomberg: ICBC hit by ransomware gang', 'https://www.bloomberg.com/news/articles/2023-11-09/icbc-seen-hit-by-ransomware-gang-linked-to-boeing-ion-attacks'),
   ('CBC: hackers disrupt Treasury trades', 'https://www.cbc.ca/1.7024858'),
   ('Globe and Mail: ICBC paid ransom, hackers say', 'https://www.theglobeandmail.com/business/international-business/asia-pacific-business/article-chinese-lender-icbc-paid-ransom-after-hack-that-disrupted-markets/')))


# ============ Added 10 Dec 2026 from the "Crisis events and bank resolution" research paper (used as a news source; facts re-checked by web search) ============
PAPER = 'Sources from the research paper “Crisis events and bank resolution” (10 Dec 2026), key facts re-checked by web search 10 Dec 2026'

case(ELEC, '2024-06-09', 'France: Macron dissolves the National Assembly; a hung parliament follows and the Barnier government falls in December',
 'French government, public-sector counterparties, French banks and markets',
 'President Macron dissolved the National Assembly on 9 June 2024 after the European elections. The 30 June and 7 July votes gave no bloc a majority. On 4 December the Barnier government lost a no-confidence vote over the social-security budget, the first French government toppled this way in more than 60 years.',
 'Barnier forced the social-security financing bill through with Article 49.3 on 2 December. The left-wing NFP and the far-right RN then voted together to remove him. François Bayrou was named prime minister.',
 'No bank service outage reported; legislation and budget decisions stalled.', NS, NS,
 'None specific to banks.', 'Political and budget uncertainty; government changes affect public-sector counterparties and policy timelines.',
 'Election completed 7 July 2024; government fell 4 December 2024, so the episode ran about six months.', 'Snap dissolution, fragmented result and a budget confrontation.',
 S(('French official gazette: dissolution decree', 'https://www.info.gouv.fr/upload/media/content/0001/10/8302099d4e4631bf7c5362ed2d7be92c9bd07a03.pdf'),
   ('IPU Parline: 2024 results and chronology', 'https://data.ipu.org/parliament/fr/FR-LC01/election/FR-LC01-E20240630/'),
   ('Al Jazeera: Barnier government loses confidence vote', 'https://www.aljazeera.com/news/2024/12/4/french-pm-michel-barniers-government-loses-confidence-vote')), PAPER)

case(TRADE, '2024-10-30', 'EU imposes countervailing duties of 7.8% to 35.3% on Chinese electric cars; China takes it to the WTO',
 'Chinese EV makers (BYD, Geely, SAIC, Tesla Shanghai), EU importers and dealers, and lenders financing them',
 'After a subsidy investigation, the EU imposed definitive extra duties on battery electric cars from China from 30 October 2024 for five years, on top of the normal 10% car duty. Rates run from 7.8% (Tesla) to 35.3% (SAIC and non-cooperating firms). China opened WTO dispute DS630.',
 'Rates: Tesla 7.8%, BYD 17.0%, Geely 18.8%, other cooperating firms 20.7%, SAIC and non-cooperating firms 35.3% (Regulation (EU) 2024/2754). Provisional duties from July 2024 were not collected.',
 'No service disruption; import costs and sourcing changed.', 'Car prices and model availability affected for buyers.', NS,
 'Trade measure for five years; WTO dispute DS630.', 'Raises inventory-finance and residual-value questions for auto lenders.',
 'Definitive from 30 October 2024 for five years, subject to review.', 'EU finding of subsidised imports threatening injury.',
 S(('European Commission: definitive duties (IP/24/5589)', 'https://ec.europa.eu/commission/presscorner/api/files/document/print/en/ip_24_5589/IP_24_5589_EN.pdf'),
   ('EU Access2Markets: duties by producer', 'https://trade.ec.europa.eu/access-to-markets/en/news/eu-commission-imposes-countervailing-duties-imports-battery-electric-vehicles-bevs-china'),
   ('WTO: DS630', 'https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds630_e.htm')), PAPER)

case(QUAKE, '2011-03-11', 'Great East Japan earthquake and tsunami: branches and ATMs lost; banks let customers withdraw without passbooks',
 'Banks, shinkin banks and credit unions in Tohoku and their customers',
 'The magnitude 9 earthquake and tsunami destroyed branches, ATMs, transport and telecoms in north-east Japan. On the day, the FSA and the Bank of Japan asked deposit-takers to let people who had lost passbooks or seals withdraw cash on proof of identity. Core payment systems kept running.',
 'The Bank of Japan supplied cash and said it stood ready to support the measures. The FSA later said evacuees could withdraw at over 100 banks other than their own (one FSA summary; not checked against underlying data). The nuclear emergency widened the impact.',
 'Local branches and ATMs out of action; core settlement continued.', 'Customers without documents could still withdraw cash under the special measures.', 'Regional damage totals are not bank losses; no bank loss figure used.',
 'No fine; joint FSA–BoJ request to relax identity and passbook rules.', 'See also the Mizuho IT outage that followed days later.',
 'Core settlement continuous; local branch and ATM restoration took different times, no single figure.', 'Natural disaster (earthquake and tsunami).',
 S(('FSA/BoJ joint request, 11 March 2011', 'https://www.fsa.go.jp/en/news/2011/20110311-1.html'),
   ('Bank of Japan: payment systems and financial institutions after the earthquake', 'https://www.boj.or.jp/en/research/brp/ron_2011/ron111027a.htm'),
   ('Japan Reconstruction Agency: disaster record', 'https://www.reconstruction.go.jp/english/topics/GEJE/')), PAPER)

case(FLOOD, '2021-07-14', 'Ahr Valley and western Europe floods: more than 180 dead; Germany sets up a €30bn reconstruction fund',
 'Households, businesses and infrastructure in Rhineland-Palatinate, North Rhine-Westphalia and neighbouring countries',
 'Extreme rain on 14–15 July 2021 caused flash floods that wiped out roads, rail, bridges and utilities in narrow valleys at the same time. More than 180 people died in Germany (134–136 in the Ahr area alone). Germany created a reconstruction fund of up to €30bn.',
 'Death tolls differ by scope: about 134–136 in the Ahr area, almost 50 more in North Rhine-Westphalia. The fund reimburses up to 80% of damage, more in hardship cases. By mid-2025 only about €2bn had been paid out in the Ahr Valley (secondary report).',
 'Premises, transport and utilities lost together in the affected valleys.', 'Customers displaced; access to branches and cash disrupted.', 'Up to €30bn public reconstruction fund (a funding envelope, not a loss figure).',
 'No bank fine.', 'Reconstruction took years.', 'Emergency in July 2021; rebuilding still under way years later.', 'Extreme rainfall in steep valleys where infrastructure shared the same footprint.',
 S(('German federal government: Ahr flood remembrance and recovery', 'https://www.bundesregierung.de/breg-de/aktuelles/gedenken-flut-ahrtal-2364150'),
   ('German law: reconstruction fund allocation', 'https://www.gesetze-im-internet.de/aufbhv_2021/BJNR421400021.html'),
   ('deutschland.de: rebuilding in the Ahr valley', 'https://www.deutschland.de/en/topic/environment/catastrophic-flooding-in-germany-rebuilding-in-the-ahr-valley')), PAPER)

case(QUAKE, '2023-02-06', 'Kahramanmaraş earthquakes: World Bank puts direct damage in Türkiye at US$34.2bn',
 'People, businesses and infrastructure in southern Türkiye and northern Syria',
 'Two major earthquakes struck south-east Türkiye on 6 February 2023. Around 46,000 people died. A World Bank rapid assessment put direct physical damage in Türkiye at US$34.2bn, about 4% of 2021 GDP, with reconstruction needs possibly two to three times that. Türkiye introduced emergency relief measures, including for borrowers.',
 'More than half the damage was to homes; railways, roads and bridges were also hit. The World Bank said the estimate could rise.',
 'Branches and infrastructure damaged; staff displaced as well as customers.', 'Customers displaced; debt-servicing difficulties; relief measures introduced.', 'US$34.2bn direct physical damage in Türkiye (World Bank; not a bank loss).',
 'No bank-wide penalty; government relief measures.', 'At least 0.5 percentage points off 2023 growth (World Bank).',
 'Immediate response in February 2023; reconstruction over years.', 'Natural disaster (earthquakes).',
 S(('World Bank: damage estimated to exceed $34 billion', 'https://www.worldbank.org/en/news/press-release/2023/02/27/earthquake-damage-in-turkiye-estimated-to-exceed-34-billion-world-bank-disaster-assessment-report'),
   ('Invest in Türkiye: emergency regulations', 'https://www.invest.gov.tr/en/news/news-from-turkey/pages/turkiye-announces-new-regulations-following-earthquake.aspx'),
   ('Fortune: World Bank damage estimate', 'https://fortune.com/2023/02/27/turkey-earthquakes-34-2-billion-damages-world-bank/')), PAPER)

case(PWR, '2003-08-14', 'Northeast blackout: a fault in Ohio cascades and cuts power to about 50 million people in the US and Canada',
 'About 50 million people in eight US states and Ontario, including New York City and Toronto',
 'On 14 August 2003 a line fault in northern Ohio, combined with an alarm failure and poor tree trimming, set off a cascade that took out 61,800 MW of load. Transport, water and communications failed. Most areas had power back by midnight; New York City and parts of Toronto took until 16 August.',
 'The US–Canada task force blamed poor system understanding, lack of situational awareness, vegetation management and reliability coordination. Mandatory US reliability standards followed.',
 'Wide failure of power, transport and other services; bank operations depended on backup generators.', 'Customers without power for hours to two days.', 'Cost estimates differ: US$4–6bn (economists), about US$6bn (US Department of Energy), US$7–10bn (ICF).',
 'Mandatory reliability standards introduced in the US.', 'Cross-border cascade.', 'Hours in most places; up to about two days in New York City and Toronto.', 'Grid management failures: situational awareness, alarms, vegetation and coordination.',
 S(('US Department of Energy: August 2003 blackout', 'https://www.energy.gov/oe/august-2003-blackout'),
   ('US–Canada task force final report (LBNL)', 'https://ets.lbl.gov/publications/final-report-august-14-2003-blackout'),
   ('NPR: 10 years after the blackout', 'https://www.npr.org/2013/08/14/210620446/10-years-after-the-blackout-how-has-the-power-grid-changed')), PAPER)

case(PWR, '2021-01-08', 'Continental Europe grid splits in two after a fault in Croatia; reserves stop it becoming a blackout (near miss)',
 'The Continental Europe power system; interruptible industrial customers in France and Italy',
 'At 14:05 CET on 8 January 2021 a busbar coupler tripped at the Ernestinovo substation in Croatia. Power flows shifted, further lines tripped and the system split into a north-west and a south-east area. Automatic reserves and contracted industrial load cuts held frequency, and the two areas were reconnected at 15:08.',
 'Transmission operators held a coordination call at 14:09. ENTSO-E and ACER investigated and published a final report in July 2021.',
 'Contracted industrial load interrupted; some local outages.', 'Most customers unaffected.', NS,
 'ENTSO-E/ACER expert investigation; no fine.', 'A near miss: a useful early-warning drill.', 'About one hour (14:05 to 15:08 CET).', 'Busbar coupler trip and cascading line trips.',
 S(('ENTSO-E: final report executive summary', 'https://eepublicdownloads.entsoe.eu/clean-documents/SOC%20documents/SOC%20Reports/Continental_Europe_Synchronous_Area_Separation_on_08_January_2021_-_Executive_Summary_updated.pdf'),
   ('ENTSO-E: final report published', 'https://www.entsoe.eu/news/2021/07/15/entso-e-publishes-final-report-on-the-separation-of-the-continental-europe-power-system-on-8-january-2021/'),
   ('ENTSO-E: second update (timeline)', 'https://www.entsoe.eu/news/2021/01/26/system-separation-in-the-continental-europe-synchronous-area-on-8-january-2021-2nd-update/')), PAPER)

case(OPS_TP + ' | ' + INTR, '2021-03-28', 'PHP source code compromise: attackers push a backdoor into php-src; PHP moves to GitHub',
 'The PHP project and every organisation building PHP from source (PHP runs most of the web, including many bank sites)',
 'On 28 March 2021 two malicious commits were pushed to the official php-src repository on git.php.net, posing as typo fixes by core maintainers Rasmus Lerdorf and Nikita Popov. The code would have let attackers run commands through a web request header. Maintainers caught and reverted it; no PHP release contained it. PHP closed its own Git server and made GitHub the official repository.',
 'The backdoor ran code from the User-Agent header when it started with "zerodium". Investigators first suspected a server breach, then a leaked user database on the master.php.net login system. All maintainers had to reset access.',
 'No production outage; organisations had to check which builds came from affected code.', 'No direct customer impact found.', NS,
 'No enforcement action.', 'Changed the trust model for a core open-source project.', 'Reverted within hours; migration to GitHub in the following weeks.', 'Compromised developer credentials or login system on PHP’s self-hosted Git infrastructure.',
 S(('PHP internals: announcement', 'https://news-web.php.net/php.internals/113838'),
   ('php.watch: git.php.net hack and move to GitHub', 'https://php.watch/news/2021/03/git-php-net-hack'),
   ('The Register: PHP repository infected', 'https://www.theregister.com/2021/03/29/php_repository_infected/')), PAPER)

case(OPS_TP, '2021-06-08', 'Fastly: one customer’s settings change triggers a hidden bug and takes down major websites for about an hour',
 'Government, news, retail and payment websites using the Fastly content-delivery network',
 'A bug introduced in a 12 May software release was set off on 8 June 2021 by a valid customer configuration change. 85% of Fastly’s network returned errors and sites such as gov.uk, Amazon, Reddit and major newspapers failed. 95% of the network was back within 49 minutes.',
 'Fastly disabled the configuration, then shipped a permanent fix. It said the customer was not at fault.',
 'Public websites and apps behind the CDN unavailable.', 'Customers and staff could not reach affected sites.', NS,
 'No penalty identified.', 'Showed how one CDN can sit in front of many unrelated firms.', 'About 49 minutes to 95% recovery.', 'Latent software bug triggered by a valid configuration change.',
 S(('Fastly: summary of June 8 outage', 'https://www.fastly.com/blog/summary-of-june-8-outage'),
   ('NPR: one customer’s settings change', 'https://www.npr.org/2021/06/09/1004684932/fastly-tuesday-internet-outage-down-was-caused-by-one-customer-changing-setting'),
   ('Axios: software bug', 'https://www.axios.com/2021/06/09/internet-outage-fastly-software-bug')), PAPER)

case(OPS_TP, '2021-12-07', 'AWS us-east-1: internal network congestion knocks out apps from Venmo to Disney+ for most of a day',
 'Companies running on AWS Northern Virginia, including Venmo, Disney+, Netflix, Instacart and Amazon’s own services',
 'On 7 December 2021 an automated capacity-scaling activity caused a surge of connections on AWS’s internal network in Northern Virginia. The congestion also blinded AWS’s monitoring and tools, slowing the fix. Payment, streaming and delivery apps failed.',
 'Impact began about 07:30 Pacific. Network devices fully recovered by 14:22 Pacific; some APIs and services took into the evening and early 8 December.',
 'Apps and APIs in the region failed or could not provision.', 'Customers could not use payment, streaming, delivery and smart-home apps.', NS,
 'No fine identified.', 'AWS’s own recovery tools were affected.', 'About seven hours for the network; service tails into the next day.', 'Automated scaling triggered unexpected client behaviour and internal network congestion.',
 S(('AWS: post-event summary', 'https://aws.amazon.com/message/12721/'),
   ('PBS NewsHour: major AWS outage', 'https://www.pbs.org/newshour/world/major-outage-hits-amazon-web-services-impacting-a-wide-variety-of-sites'),
   ('InfoQ: AWS outage postmortem', 'https://www.infoq.com/news/2021/12/aws-outage-postmortem')), PAPER)

case(OPS_TP, '2023-01-11', 'FAA NOTAM outage: contractors delete files and trigger the first US nationwide ground stop since 9/11',
 'US airlines, airports and passengers',
 'The FAA’s system for safety notices to pilots failed late on 10 January 2023. On the morning of 11 January the FAA halted all domestic departures for nearly two hours. More than 10,000 flights were delayed. The FAA found contractors had unintentionally deleted files while fixing synchronisation between the live and backup databases.',
 'No evidence of a cyberattack. The pause was lifted at about 09:00 Eastern; airline schedules took longer to recover.',
 'Nationwide departure pause; airline operations disrupted.', 'More than 10,000 flights delayed (FlightAware estimates differ).', NS,
 'FAA corrective measures; no fine found.', 'A shared public dependency failing for a whole sector.', 'Nearly two hours of ground stop; system restored the same day.', 'Contractor error deleting files during database synchronisation.',
 S(('FAA: NOTAM statement', 'https://www.faa.gov/newsroom/faa-notam-statement'),
   ('NPR: contractors deleted files', 'https://www.npr.org/2023/01/19/1150196884/faa-notam-flights-deleted-files'),
   ('ICAO paper: NOTAM outage and improvements', 'https://www.icao.int/APAC/Meetings/2023%20AAITF18/IP06%20NOTAM%20System%20in%20the%20US%20January%2011%202023%20Outage%20and%20Subsequent%20Improvements.pdf')), PAPER)

case(OPS_TP, '2023-01-25', 'Microsoft 365 and Azure: a router command takes down Teams and Outlook worldwide for about five hours',
 'Microsoft 365 (Teams, Outlook, SharePoint, OneDrive) and Azure customers worldwide',
 'A planned change to a router’s IP address on Microsoft’s wide-area network sent a command that made every router recompute its routes. Connectivity to Azure and Microsoft 365 broke between 07:05 and 12:43 UTC on 25 January 2023. Staff could not use email or Teams.',
 'Microsoft rolled the change back. It said the command had not been properly vetted. Its own automated health systems were paused by the problem. A separate issue left some Outlook impact until 03:50 UTC on 26 January.',
 'Email, Teams and cloud connections degraded worldwide.', 'Customer-facing teams lost their main tools at the same time as internal coordination.', NS,
 'No fine found.', 'Crisis teams that relied on Teams lost their channel.', 'About five and a half hours (07:05–12:43 UTC); residual issues until the next day.', 'Unvetted router command during a planned network change.',
 S(('Microsoft Azure status history (VSG1-B90)', 'https://azure.status.microsoft/status/history?trackingId=VSG1-B90'),
   ('The Register: WAN router IP address change', 'https://www.theregister.com/2023/01/30/wan_router_ip_address_change/'),
   ('NPR: Outlook and Teams down', 'https://www.npr.org/2023/01/25/1151279866/outlook-teams-sharepoint-outage-microsoft-365')), PAPER)

case(OPS_TP, '2024-07-18', 'Microsoft Azure Central US outage: a storage configuration change grounds Frontier Airlines, hours before CrowdStrike',
 'Azure customers in the Central US region, Microsoft 365 services and airlines such as Frontier',
 'Late on 18 July 2024 a configuration change blocked access between storage and compute in Azure’s Central US region. Azure and Microsoft 365 services failed. Frontier Airlines cancelled 147 flights and delayed 212. Hours later the separate CrowdStrike update crashed Windows machines worldwide.',
 'Microsoft dates the start at about 21:56 UTC on 18 July (other analyses say 21:40). Service was restored progressively during 19 July.',
 'Azure workloads and Microsoft 365 services down in the region.', 'Airline booking, check-in and boarding passes affected at Frontier.', NS,
 'No fine identified.', 'Two unrelated incidents in one day made it hard to tell which caused what.', 'About 14 hours, into 19 July.', 'Faulty configuration change (allow list) cutting storage off from compute.',
 S(('Microsoft Azure status history (1K80-N_8)', 'https://azure.status.microsoft/en-us/status/history/?trackingId=1K80-N_8'),
   ('Notebookcheck: Central US Azure outage', 'https://www.notebookcheck.net/Microsoft-Azure-and-Microsoft-365-services-affected-by-Central-US-Azure-outage-resulting-from-bad-configuration-change.865216.0.html'),
   ('Futurum: what went wrong', 'https://futurumgroup.com/insights/microsofts-central-us-azure-outage-what-went-wrong/')), PAPER)

case(RANS + ' | ' + OPS_TP, '2024-02-21', 'Change Healthcare ransomware: the main US health-payments hub goes offline; UnitedHealth’s cost passes US$3bn',
 'US hospitals, doctors and pharmacies, their patients, and UnitedHealth Group',
 'UnitedHealth disconnected its Change Healthcare unit after a ransomware attack, cutting off claims, pharmacy and payment processing across the US. Providers lost cash flow for weeks; UnitedHealth advanced interest-free loans. For 2024 it reported US$2.2bn of direct response costs and US$867m of lost revenue, about US$3.1bn in all.',
 'The attack was disclosed on 21 February 2024. Pharmacy and payment functions came back in stages from March; patient notifications took much longer.',
 'Claims, pharmacy and payment processing stopped nationwide.', 'Patients faced pharmacy and billing interruptions; providers faced a liquidity squeeze.', 'US$2.2bn direct response costs and US$867m business disruption in 2024 (10-K); total about US$3.1bn (secondary reports).',
 'Regulatory and congressional scrutiny; no single fine total.', 'A payment intermediary failure that became a liquidity problem for its customers.', 'Weeks to restore core payments; notifications took months.', 'Ransomware attack on a central intermediary.',
 S(('UnitedHealth Group 2024 Form 10-K', 'https://www.sec.gov/Archives/edgar/data/731766/000073176625000063/unh-20241231.htm'),
   ('OFR 2024 annual report', 'https://www.financialresearch.gov/annual-reports/files/OFR-AR-2024_web.pdf'),
   ('Healthcare Dive: costs reach US$3.1bn', 'https://www.healthcaredive.com/news/unitedhealth-unh-2024-record-revenue/737477/')), PAPER)

case(OPS_TP + ' | ' + COND, '2024-05-11', 'Synapse bankruptcy: fintech middleman collapses, freezing customer money at partner banks; US$65–95m shortfall',
 'Customers of fintech apps (Yotta, Juno and others) using Synapse, and partner banks including Evolve',
 'Banking-as-a-service firm Synapse went bankrupt in April 2024. In May it cut partner banks off from its systems, so they froze customer accounts because nobody could say who owned what. The trustee estimated a shortfall of US$65–95m. The CFPB sued Synapse in 2025 and set aside about US$46m from its penalty fund for victims.',
 'Ledgers were split across banks and programmes. Evolve said most funds had been moved to other banks in late 2023 on Synapse’s instructions; customers dispute the payouts.',
 'Fintech accounts frozen; partner banks reconciling.', 'Customers lost access to savings for months; some received only part of their money.', 'Shortfall estimated at US$65–95m (trustee); CFPB projects US$60–90m.',
 'CFPB complaint (2025); about US$46m allocated from the CFPB civil penalty fund.', 'Showed the risk of not knowing each end customer’s balance.', 'Months, with staged distributions; not fully resolved.', 'Failure of a non-bank intermediary with poor records of who owned the money.',
 S(('CFPB: Synapse complaint', 'https://files.consumerfinance.gov/f/documents/cfpb_synapse-financial-technologies_complaint_2025-08.pdf'),
   ('NBC News: savings vanish in Synapse crisis', 'https://www.nbcnews.com/business/consumer/-no-money-thousands-americans-see-savings-vanish-synapse-fintech-crisi-rcna181419'),
   ('American Banker: CFPB to refund US$46m', 'https://www.americanbanker.com/news/cfpb-to-refund-46-million-to-synapse-victims')), PAPER)

case(GFC + ' | ' + RUN, '2008-10-07', 'Iceland: Glitnir, Landsbanki and Kaupthing collapse within days; domestic banking moved to new banks, Icesave savers abroad left out',
 'Iceland’s three largest banks, their domestic customers, and foreign depositors including Icesave savers in the UK and the Netherlands',
 'When wholesale funding dried up in 2008, Iceland’s three big banks failed amid deposit runs. The Emergency Act (6–7 October) let the regulator take them over. Domestic deposits and assets went into new banks (Arion, Íslandsbanki, Landsbankinn); the old banks were wound up, with losses for shareholders and foreign creditors.',
 'Resolution committees were appointed for Glitnir and Landsbanki on 7 October and Kaupthing on 9 October. Landsbanki’s online Icesave accounts had over 300,000 UK customers, which started a long dispute with the UK and the Netherlands.',
 'Domestic payments and deposits kept running through the new banks.', 'Domestic depositors protected; foreign Icesave savers frozen and later paid via their own governments.', 'Fiscal cost and estate recoveries depend on scope and valuation; no single figure used.',
 'Emergency Act gave depositors priority over other unsecured creditors.', 'Home and host countries treated depositors differently.', 'Takeovers within days; estates and disputes took years.', 'Rapid growth funded by wholesale markets that froze.',
 S(('IMF: Iceland country report 2012', 'https://www.elibrary.imf.org/view/journals/002/2012/089/article-A001-en.xml'),
   ('Yale: Kaupthing emergency liquidity', 'https://newbagehot.yale.edu/docs/iceland-kaupthing-emergency-liquidity-program-2008'),
   ('Yale: Landsbanki restructuring', 'https://newbagehot.yale.edu/docs/iceland-landsbanki-restructuring-2008')), PAPER)

case(T23 + ' | ' + RUN, '2023-03-13', 'Silicon Valley Bank UK sold to HSBC for £1 over a weekend, after withdrawals follow the US parent’s failure',
 'SVB UK’s customers (mostly tech and life-science firms) and HSBC UK',
 'After US regulators closed Silicon Valley Bank on Friday 10 March 2023, UK customers pulled money from SVB UK. The Bank of England first said it would put the bank into insolvency, then on Monday 13 March used its resolution powers to sell it to HSBC UK for £1. Deposits stayed safe; no taxpayer money was used.',
 'SVB UK had about £5.5bn of loans and £6.7bn of deposits. The US parent’s assets and liabilities were excluded.',
 'Banking services continued without interruption.', 'Customers could keep transacting; all deposits protected.', 'Sale for £1 (share consideration); no public money used.',
 'Bank of England resolution under the Banking Act 2009; statutory report published 2024.', 'Shows how a local subsidiary can be separated fast if it can run on its own.', 'Over one weekend: Friday closure of parent to Monday sale.', 'Contagion from the US parent’s failure.',
 S(('Bank of England: section 79A report on the transfer to HSBC UK', 'https://www.bankofengland.co.uk/paper/2024/report-under-section-79a-of-the-banking-act-2009-on-the-transfer-of-svb-uk-to-hsbc-uk'),
   ('HM Treasury: sale of SVB UK', 'https://www.gov.uk/government/news/government-and-bank-of-england-facilitate-sale-of-silicon-valley-bank-uk'),
   ('HSBC: acquisition of SVB UK', 'https://www.hsbc.com/news-and-views/news/media-releases/2023/hsbc-acquires-silicon-valley-bank-uk-limited')), PAPER)

case(USS, '2026-01-30', 'Metropolitan Capital Bank & Trust (Chicago) fails: first US bank failure of 2026; deposits go to First Independence Bank',
 'Customers of Metropolitan Capital Bank & Trust, Chicago',
 'Illinois regulators closed the bank on Friday 30 January 2026 for unsafe and unsound conditions and appointed the FDIC as receiver. First Independence Bank of Detroit took on substantially all deposits and about US$251m of assets; the office reopened as its branch on Monday 2 February. No depositor lost money.',
 'The bank had US$261.1m of assets and US$212.1m of deposits at 30 September 2025. The FDIC Inspector General linked the failure to persistent asset-quality problems.',
 'Branch reopened under the buyer on the next business day.', 'All deposits protected.', 'Estimated cost to the Deposit Insurance Fund about US$19.7m (FDIC preliminary).',
 'State closure; FDIC receivership; FDIC OIG failure review.', NS, 'Over a weekend.', 'Asset-quality problems that wore down capital (FDIC OIG).',
 S(('FDIC: First Independence Bank assumes all deposits', 'https://fdic.gov/news/press-releases/2026/first-independence-bank-detroit-michigan-assumes-all-deposits-metropolitan'),
   ('Illinois IDFPR: steps to protect depositors', 'https://idfpr.illinois.gov/news/2026/state-of-illinois-announces-steps-to-protect-consumers-deposits-state-chartered-bank.html'),
   ('FDIC OIG: failed bank review', 'https://www.fdicoig.gov/news/summary-announcements/failed-bank-review-metropolitan-capital-bank-trust-chicago-il')), PAPER)

# Extra sources from the research paper for cases already above (added only if the URL is not already listed)
EXTRA = {
 'Brexit': [('EUR-Lex: UK withdrawal', 'https://eur-lex.europa.eu/content/news/Brexit-UK-withdrawal-from-the-eu.html'), ('FCA: end of transition', 'https://www.fca.org.uk/firms/eu-withdrawal-transition-period')],
 '2018-07-06': [('WTO: DS543', 'https://www.wto.org/english/tratop_e/dispu_e/cases_e/ds543_e.htm'), ('CRS: Section 301 and Phase One', 'https://www.everycrsreport.com/reports/IF12125.html')],
 '2025-04-02': [('US government: Geneva joint statement', 'https://www.govinfo.gov/content/pkg/DCPD-202500592/html/DCPD-202500592.htm'), ('China State Council: Geneva joint statement', 'https://english.www.gov.cn/news/202505/12/content_WS6821a0bbc6d0868f4e8f2792.html')],
 '2025-07-27': [('European Commission: EU–US joint statement', 'https://policy.trade.ec.europa.eu/news/joint-statement-united-states-european-union-framework-agreement-reciprocal-fair-and-balanced-trade-2025-08-21_en'), ('US Supreme Court: Learning Resources v. Trump', 'https://www.supremecourt.gov/opinions/25pdf/24-1287_4gcj.pdf')],
 'Russia invades': [('Council of the EU: banks removed from SWIFT', 'https://www.consilium.europa.eu/en/press/press-releases/2022/03/02/russia-s-military-aggression-against-ukraine-eu-bans-certain-russian-banks-from-swift-system-and-introduces-further-restrictions/'), ('European Commission: third sanctions package', 'https://finance.ec.europa.eu/news/eu-adopts-3rd-package-sanctions-against-russia-its-continued-illegal-war-against-ukraine-2022-03-02_en')],
 'Hurricane Sandy': [('SEC: Regulation SHO FAQ on Hurricane Sandy', 'https://www.sec.gov/files/divisions/marketreg/regulation-sho-faq-regarding-hurricane-sandy.htm')],
 'Valencia': [('Banco de España: DANA and the financial system', 'https://www.bde.es/f/webbe/GAP/Secciones/Publicaciones/InformesBoletinesRevistas/RevistaEstabilidadFinanciera/25/1_REF48_DANA.pdf'), ('BOE: Real Decreto-ley 6/2024', 'https://www.boe.es/eli/es/rdl/2024/11/05/6/con/20241106')],
 'European grid': [('ENTSO-E: final report on 4 November 2006', 'https://www.entsoe.eu/fileadmin/user_upload/_library/publications/ce/otherreports/Final-Report-20070130.pdf'), ('Bundesnetzagentur: report', 'https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/Versorgungssicherheit/Netzreserve/DL/Bericht_10.pdf')],
 'Heathrow': [('NESO: North Hyde final report', 'https://www.neso.energy/news/final-report-review-north-hyde-substation-outage'), ('Ofgem: investigation into National Grid', 'https://www.ofgem.gov.uk/enforcement-case/investigation-national-grid-electricity-transmission-plc-and-its-compliance-obligations-under-section-92-electricity-act-1989-and-slc-b71-its-electricity-transmission-licence-relation-north-hyde-substation')],
 'Iberian': [('ENTSO-E: expert panel final report', 'https://www.entsoe.eu/news/2026/03/20/entso-e-publishes-expert-panel-final-report-on-28-april-2025-blackout-in-spain-and-portugal/'), ('La Moncloa: government report, 17 June 2025', 'https://www.lamoncloa.gob.es/consejodeministros/referencias/Paginas/2025/20250617-referencia-rueda-de-prensa-ministros.aspx')],
 'CrowdStrike': [('CrowdStrike: Channel File 291 root cause analysis', 'https://www.crowdstrike.com/en-us/blog/channel-file-291-rca-available/'), ('Microsoft: helping customers through the outage', 'https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/'), ('Delta: September quarter 2024 results', 'https://ir.delta.com/news/news-details/2024/Delta-Air-Lines-Announces-September-Quarter-2024-Financial-Results/default.aspx')],
 'TSB': [('FCA: TSB fined £48m', 'https://www.fca.org.uk/news/press-releases/tsb-fined-48m-operational-resilience-failings')],
 'AWS us-east-1': [('AWS: post-event summary, October 2025', 'https://aws.amazon.com/message/101925/'), ('Amazon: outage update', 'https://www.aboutamazon.com/news/aws/aws-service-disruptions-outage-update'), ('UK Parliament committee evidence', 'https://committees.parliament.uk/publications/49836/documents/267185/default/')],
 'Cloudflare': [('Cloudflare: 18 November 2025 outage', 'https://blog.cloudflare.com/18-november-2025-outage/')],
 'Lehman': [('FDIC: crisis and response', 'https://www.fdic.gov/sites/default/files/2024-03/crisis-response.pdf'), ('Federal Reserve History: Lehman Brothers', 'https://www.federalreservehistory.org/essays/lehman-brothers')],
 'Washington Mutual': [('FDIC archive: WaMu', 'https://archive.fdic.gov/view/fdic/3396/fdic_3396_DS1.pdf'), ('JPMorgan Chase: acquires WaMu deposits and assets', 'https://jpmorganchaseco.gcs-web.com/news-releases/news-release-details/jpmorgan-chase-acquires-deposits-assets-and-certain-liabilities')],
 'Northern Rock': [('NAO: nationalisation of Northern Rock', 'https://www.nao.org.uk/reports/hm-treasury-the-nationalisation-of-northern-rock/'), ('NAO: report (2012)', 'https://www.nao.org.uk/wp-content/uploads/2012/05/121320.pdf')],
 'Banco Popular': [('ECB: Popular failing or likely to fail', 'https://www.bankingsupervision.europa.eu/press/pr/date/2017/html/ssm.pr170607.bg.html'), ('SRB: Banco Popular', 'https://www.srb.europa.eu/en/node/315'), ('EU Court of Justice: C-535/22', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A62022CJ0535')],
 'Silicon Valley Bank:': [('Federal Reserve: review of SVB supervision', 'https://www.federalreserve.gov/newsevents/pressreleases/bcreg20230428a.htm')],
 'Signature': [('FDIC OIG: material loss review, Signature Bank', 'https://fdicoig.gov/news/summary-announcements/material-loss-review-signature-bank-new-york'), ('FSB: 2023 bank failures, lessons for resolution', 'https://www.fsb.org/2023/10/2023-bank-failures-preliminary-lessons-learnt-for-resolution/')],
 'Credit Suisse taken': [('FINMA: Credit Suisse and UBS', 'https://www.finma.ch/en/news/2023/03/20230319-mm-cs-ubs/'), ('Swiss Federal Administrative Court: AT1 write-off unlawful', 'https://www.bvger.ch/en/newsroom/media-releases/unlawful-write-off-at1-capital-instruments-2385'), ('FSB: 2023 bank failures, lessons for resolution', 'https://www.fsb.org/2023/10/2023-bank-failures-preliminary-lessons-learnt-for-resolution/')],
 'First Republic': [('FDIC: First Republic press release', 'https://www.fdic.gov/news/press-releases/2023/pr23073a.pdf'), ('JPMorgan Chase: acquires First Republic', 'https://www.jpmorganchase.com/ir/news/2023/jpmc-acquires-substantial-majority-of-assets-and-assumes-certain-liabilities-of-first-republic-bank')],
 'Heartland': [('Fed OIG: material loss review, Heartland Tri-State', 'https://oig.federalreserve.gov/reports/board-material-loss-review-heartland-tri-state-bank-feb2024.htm'), ('Fed OIG: former CEO sentenced', 'https://oig.federalreserve.gov/releases/news-statement-heartland-ceo-sentence-aug2024.htm')],
 'Republic First': [('FDIC OIG: material loss review, Republic First', 'https://fdicoig.gov/news/summary-announcements/material-loss-review-republic-first-bank'), ('Fulton Bank: acquires Republic First from the FDIC', 'https://www.fultonbank.com/about/news/fulton-financial-corporation-acquires-substantially-all-of-the-assets-and-assumes-substantially-all-of-the-deposits-of-republic-first-bank-from-the-fdic')],
}

def add_extra():
    used = set()
    for c in C:
        for k, srcs in EXTRA.items():
            if (k[:4].isdigit() and c[1] == k) or (not k[:4].isdigit() and c[2].startswith(k)):
                used.add(k)
                have = c[13]
                for n, url in srcs:
                    if url.rstrip('/') not in have:
                        have += '\n' + n + ' | ' + url
                c[13] = have
                if 'research paper' not in c[14]:
                    c[14] += '; extra sources from the research paper “Crisis events and bank resolution”'
    missing = set(EXTRA) - used
    assert not missing, missing

def main():
    book = u.read_xlsx(WB)
    add_extra()
    rows = [H]
    for i, c in enumerate(C, 1):
        assert c[1][:4].isdigit(), c[2]
        assert c[13].count(' | ') >= 1, c[2]
        rows.append(['W%02d' % i] + c)
    heads = [r[3] for r in rows[1:]]
    assert len(heads) == len(set(heads)), 'duplicate headline'
    book['Wargame cases'] = rows
    u.write_xlsx(book, WB)
    print('Wargame cases: %d' % (len(rows) - 1))

if __name__ == '__main__':
    main()
