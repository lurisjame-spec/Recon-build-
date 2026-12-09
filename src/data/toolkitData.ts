export type ToolKind =
  | "Web"
  | "CLI"
  | "Dataset"
  | "Burp ext"
  | "App"
  | "Framework"
  | "Wordlist"
  | "Platform"
  | "Learn";

export interface ReconTool {
  index: string;
  kind: ToolKind;
  name: string;
  url: string;
  description: string;
  command?: string;
  sourceLabel: string;
  meta: string[];
}

export interface ReconStage {
  id: string;
  number: string;
  title: string;
  description: string;
  tools: ReconTool[];
}

export interface PipelineStep {
  step: string;
  title: string;
  description: string;
  command: string;
}

export const SOURCE_META = {
  collectedBy: "WAIDA",
  checkedDate: "8 Dec 2026",
  totalTools: 100,
  totalStages: 16,
  totalCommands: 71,
  openSourceCount: 78,
  rulesTitle: "Rules of the road",
  rulesBody:
    "Stay in scope. Read the program policy first, respect rate limits and out-of-scope lists, and never test a host you aren't authorised to. Stars and last-commit dates were read from GitHub on 8 Dec 2026; they change.",
} as const;

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    "step": "01",
    "title": "Scope",
    "description": "Expand the program's roots into everything they own",
    "command": "asnmap -org 'Target Inc' -silent | anew ranges.txt"
  },
  {
    "step": "02",
    "title": "Subdomains",
    "description": "Every passive source at once",
    "command": "subfinder -d target.com -all -silent | anew subs.txt"
  },
  {
    "step": "03",
    "title": "Resolve",
    "description": "Keep only names that resolve, wildcards filtered",
    "command": "puredns resolve subs.txt -r resolvers.txt -w resolved.txt"
  },
  {
    "step": "04",
    "title": "Probe",
    "description": "Live web servers with status, title and tech",
    "command": "httpx -l resolved.txt -sc -title -td -o live.txt"
  },
  {
    "step": "05",
    "title": "Crawl",
    "description": "Live crawl plus archived URLs, deduplicated",
    "command": "katana -list live.txt -jc -silent | anew urls.txt && gau --subs target.com | anew urls.txt"
  },
  {
    "step": "06",
    "title": "Scan",
    "description": "Templates for the quick wins",
    "command": "nuclei -l live.txt -s medium,high,critical -o findings.txt"
  }
];

export const RECON_STAGES: ReconStage[] = [
  {
    "id": "scope",
    "number": "01",
    "title": "Scope & assets",
    "description": "Who owns what. Map ASNs, IP ranges, certificates and acquisitions before you touch a subdomain.",
    "tools": [
      {
        "index": "01",
        "kind": "Web",
        "name": "bgp.he.net",
        "url": "https://bgp.he.net",
        "description": "Hurricane Electric's BGP toolkit: search an org name, get its ASNs, prefixes and peers.",
        "sourceLabel": "bgp.he.net",
        "meta": []
      },
      {
        "index": "02",
        "kind": "CLI",
        "name": "asnmap",
        "url": "https://github.com/projectdiscovery/asnmap",
        "description": "Maps an organisation, domain or IP to its ASN and CIDR ranges from the command line.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.2k",
          "upd Nov 2026"
        ],
        "command": "asnmap -org 'Target Inc' -silent"
      },
      {
        "index": "03",
        "kind": "CLI",
        "name": "mapcidr",
        "url": "https://github.com/projectdiscovery/mapcidr",
        "description": "Expands, splits and aggregates CIDR ranges so you can feed them to other tools.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.2k",
          "upd Dec 2026"
        ],
        "command": "mapcidr -cidr 192.0.2.0/24 -silent"
      },
      {
        "index": "04",
        "kind": "CLI",
        "name": "Metabigor",
        "url": "https://github.com/j3ssie/metabigor",
        "description": "OSINT helper that finds an org's IP ranges and ASN info without an API key.",
        "sourceLabel": "github · j3ssie",
        "meta": [
          "★ 1.9k",
          "upd Aug 2026"
        ],
        "command": "echo 'Target Inc' | metabigor net --org -o ranges.txt"
      },
      {
        "index": "05",
        "kind": "CLI",
        "name": "tlsx",
        "url": "https://github.com/projectdiscovery/tlsx",
        "description": "Grabs TLS certificates at scale; SAN and CN fields reveal more hostnames and sibling domains.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.2k",
          "upd Dec 2026"
        ],
        "command": "tlsx -l hosts.txt -san -cn -silent"
      },
      {
        "index": "06",
        "kind": "CLI",
        "name": "cdncheck",
        "url": "https://github.com/projectdiscovery/cdncheck",
        "description": "Tells you which IPs sit behind a CDN, cloud or WAF so you don't waste scans on Cloudflare.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1k",
          "upd Dec 2026"
        ],
        "command": "cdncheck -i ips.txt"
      },
      {
        "index": "07",
        "kind": "Dataset",
        "name": "bounty-targets-data",
        "url": "https://github.com/arkadiyt/bounty-targets-data",
        "description": "Hourly-updated dump of in-scope assets from public HackerOne, Bugcrowd, Intigriti and YesWeHack programs.",
        "sourceLabel": "github · arkadiyt",
        "meta": [
          "★ 4k",
          "upd Dec 2026"
        ]
      }
    ]
  },
  {
    "id": "subs",
    "number": "02",
    "title": "Subdomains",
    "description": "Passive sources, certificate logs and permutations. Collect every name, sort out what's real later.",
    "tools": [
      {
        "index": "08",
        "kind": "CLI",
        "name": "subfinder",
        "url": "https://github.com/projectdiscovery/subfinder",
        "description": "Fast passive subdomain enumeration across dozens of sources. The default first step.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 14.9k",
          "upd Dec 2026"
        ],
        "command": "subfinder -d target.com -all -silent -o subs.txt"
      },
      {
        "index": "09",
        "kind": "CLI",
        "name": "Amass",
        "url": "https://github.com/owasp-amass/amass",
        "description": "OWASP's in-depth attack-surface mapper: passive sources, DNS, scraping and graph storage.",
        "sourceLabel": "github · owasp-amass",
        "meta": [
          "★ 15.6k",
          "upd Oct 2026"
        ],
        "command": "amass enum -d target.com"
      },
      {
        "index": "10",
        "kind": "CLI",
        "name": "assetfinder",
        "url": "https://github.com/tomnomnom/assetfinder",
        "description": "Tiny, fast tool by tomnomnom that finds domains and subdomains related to a target.",
        "sourceLabel": "github · tomnomnom",
        "meta": [
          "★ 3.7k",
          "upd Apr 2020"
        ],
        "command": "assetfinder --subs-only target.com"
      },
      {
        "index": "11",
        "kind": "CLI",
        "name": "Findomain",
        "url": "https://github.com/Findomain/Findomain",
        "description": "Rust subdomain finder that pulls from certificate logs and APIs, with built-in resolving.",
        "sourceLabel": "github · Findomain",
        "meta": [
          "★ 3.9k",
          "upd Nov 2026"
        ],
        "command": "findomain -t target.com -u subs.txt"
      },
      {
        "index": "12",
        "kind": "Dataset",
        "name": "Chaos",
        "url": "https://chaos.projectdiscovery.io",
        "description": "ProjectDiscovery's public dataset of subdomains for bug bounty programs, plus a CLI client.",
        "sourceLabel": "chaos.projectdiscovery.io",
        "meta": [],
        "command": "chaos -d target.com -silent"
      },
      {
        "index": "13",
        "kind": "Web",
        "name": "crt.sh",
        "url": "https://crt.sh",
        "description": "Certificate Transparency search. Every cert ever issued for the domain, with its names.",
        "sourceLabel": "crt.sh",
        "meta": [],
        "command": "curl -s 'https://crt.sh/?q=%25.target.com&output=json' | jq -r '.[].name_value' | sort -u"
      },
      {
        "index": "14",
        "kind": "CLI",
        "name": "github-subdomains",
        "url": "https://github.com/gwen001/github-subdomains",
        "description": "Finds subdomains of a target mentioned in public GitHub code.",
        "sourceLabel": "github · gwen001",
        "meta": [
          "★ 877",
          "upd Mar 2023"
        ],
        "command": "github-subdomains -d target.com -t $GITHUB_TOKEN"
      },
      {
        "index": "15",
        "kind": "CLI",
        "name": "alterx",
        "url": "https://github.com/projectdiscovery/alterx",
        "description": "Generates smart subdomain permutations (dev-api, api-staging...) from names you already found.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1k",
          "upd Dec 2026"
        ],
        "command": "cat subs.txt | alterx | dnsx -silent"
      }
    ]
  },
  {
    "id": "dns",
    "number": "03",
    "title": "DNS resolve & brute",
    "description": "Turn a pile of names into ones that actually resolve, and brute-force the ones nobody published.",
    "tools": [
      {
        "index": "16",
        "kind": "CLI",
        "name": "puredns",
        "url": "https://github.com/d3mondev/puredns",
        "description": "Accurate mass resolver and bruteforcer built on massdns that filters wildcards and poisoned answers.",
        "sourceLabel": "github · d3mondev",
        "meta": [
          "★ 2.3k",
          "upd Feb 2026"
        ],
        "command": "puredns resolve subs.txt -r resolvers.txt -w resolved.txt"
      },
      {
        "index": "17",
        "kind": "CLI",
        "name": "dnsx",
        "url": "https://github.com/projectdiscovery/dnsx",
        "description": "Multi-purpose DNS toolkit: resolve, pull records, check wildcards, brute-force.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 2.9k",
          "upd Dec 2026"
        ],
        "command": "dnsx -l subs.txt -a -resp -silent"
      },
      {
        "index": "18",
        "kind": "CLI",
        "name": "shuffledns",
        "url": "https://github.com/projectdiscovery/shuffledns",
        "description": "massdns wrapper for active bruteforce and resolving, with wildcard handling.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.7k",
          "upd Nov 2026"
        ],
        "command": "shuffledns -d target.com -w words.txt -r resolvers.txt -mode bruteforce"
      },
      {
        "index": "19",
        "kind": "CLI",
        "name": "massdns",
        "url": "https://github.com/blechschmidt/massdns",
        "description": "High-performance stub resolver. The engine under puredns and shuffledns.",
        "sourceLabel": "github · blechschmidt",
        "meta": [
          "★ 3.7k",
          "upd Sep 2026"
        ],
        "command": "massdns -r resolvers.txt -t A -o S -w out.txt subs.txt"
      },
      {
        "index": "20",
        "kind": "Dataset",
        "name": "trickest/resolvers",
        "url": "https://github.com/trickest/resolvers",
        "description": "Regularly refreshed list of public DNS resolvers that actually work, ready for massdns.",
        "sourceLabel": "github · trickest",
        "meta": [
          "★ 1.1k",
          "upd Oct 2026"
        ],
        "command": "wget https://raw.githubusercontent.com/trickest/resolvers/main/resolvers.txt"
      },
      {
        "index": "21",
        "kind": "CLI",
        "name": "dnsvalidator",
        "url": "https://github.com/vortexau/dnsvalidator",
        "description": "Builds your own list of trustworthy resolvers by checking them against known answers.",
        "sourceLabel": "github · vortexau",
        "meta": [
          "★ 755",
          "upd Sep 2026"
        ],
        "command": "dnsvalidator -tL https://public-dns.info/nameservers.txt -threads 100 -o resolvers.txt"
      }
    ]
  },
  {
    "id": "probe",
    "number": "04",
    "title": "HTTP probing",
    "description": "Which hosts answer, what they run, what they look like. Screenshots beat reading 4,000 status codes.",
    "tools": [
      {
        "index": "22",
        "kind": "CLI",
        "name": "httpx",
        "url": "https://github.com/projectdiscovery/httpx",
        "description": "Probes hosts for live web servers and returns status, title, tech stack and more in one pass.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 10.7k",
          "upd Dec 2026"
        ],
        "command": "httpx -l resolved.txt -sc -title -td -o live.txt"
      },
      {
        "index": "23",
        "kind": "CLI",
        "name": "gowitness",
        "url": "https://github.com/sensepost/gowitness",
        "description": "Screenshots every live site with headless Chrome and gives you a browsable report.",
        "sourceLabel": "github · sensepost",
        "meta": [
          "★ 4.6k",
          "upd Oct 2026"
        ],
        "command": "gowitness scan file -f live.txt"
      },
      {
        "index": "24",
        "kind": "CLI",
        "name": "EyeWitness",
        "url": "https://github.com/RedSiege/EyeWitness",
        "description": "Screenshots websites, grabs headers and flags default credentials where it recognises the app.",
        "sourceLabel": "github · RedSiege",
        "meta": [
          "★ 5.9k",
          "upd Dec 2026"
        ],
        "command": "./EyeWitness.py -f live.txt --web"
      },
      {
        "index": "25",
        "kind": "CLI",
        "name": "wafw00f",
        "url": "https://github.com/EnableSecurity/wafw00f",
        "description": "Fingerprints the web application firewall in front of a site.",
        "sourceLabel": "github · EnableSecurity",
        "meta": [
          "★ 6.6k",
          "upd Dec 2026"
        ],
        "command": "wafw00f https://target.com"
      }
    ]
  },
  {
    "id": "ports",
    "number": "05",
    "title": "Port scanning",
    "description": "The web app on 443 is the front door. Admin panels live on the other ports.",
    "tools": [
      {
        "index": "26",
        "kind": "CLI",
        "name": "naabu",
        "url": "https://github.com/projectdiscovery/naabu",
        "description": "Fast SYN/CONNECT port scanner that pipes cleanly into httpx and nuclei.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 6.4k",
          "upd Dec 2026"
        ],
        "command": "naabu -list hosts.txt -top-ports 1000 -silent"
      },
      {
        "index": "27",
        "kind": "CLI",
        "name": "Nmap",
        "url": "https://nmap.org",
        "description": "The reference port scanner: service detection, versions and NSE scripts.",
        "sourceLabel": "nmap.org",
        "meta": [],
        "command": "nmap -sV -sC -p- -T4 target.com"
      },
      {
        "index": "28",
        "kind": "CLI",
        "name": "masscan",
        "url": "https://github.com/robertdavidgraham/masscan",
        "description": "Asynchronous scanner built for huge IP ranges. Use a sane --rate on bounty targets.",
        "sourceLabel": "github · robertdavidgraham",
        "meta": [
          "★ 26.2k",
          "upd Oct 2026"
        ],
        "command": "masscan -p1-65535 192.0.2.0/24 --rate 1000"
      },
      {
        "index": "29",
        "kind": "CLI",
        "name": "RustScan",
        "url": "https://github.com/RustScan/RustScan",
        "description": "Finds open ports fast, then hands them to Nmap for the detailed scan.",
        "sourceLabel": "github · RustScan",
        "meta": [
          "★ 20.9k",
          "upd Dec 2026"
        ],
        "command": "rustscan -a target.com -- -sV"
      },
      {
        "index": "30",
        "kind": "CLI",
        "name": "smap",
        "url": "https://github.com/s0md3v/smap",
        "description": "Nmap-style output from Shodan's free InternetDB, with zero packets sent to the target.",
        "sourceLabel": "github · s0md3v",
        "meta": [
          "★ 3.3k",
          "upd Aug 2026"
        ],
        "command": "smap -iL hosts.txt"
      }
    ]
  },
  {
    "id": "urls",
    "number": "06",
    "title": "Crawling & URLs",
    "description": "Live crawling plus archived URLs. Old endpoints that still respond are where bugs hide.",
    "tools": [
      {
        "index": "31",
        "kind": "CLI",
        "name": "katana",
        "url": "https://github.com/projectdiscovery/katana",
        "description": "Next-gen crawler with headless mode and JavaScript endpoint parsing.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 18k",
          "upd Dec 2026"
        ],
        "command": "katana -list live.txt -d 3 -jc -silent -o crawl.txt"
      },
      {
        "index": "32",
        "kind": "CLI",
        "name": "gau",
        "url": "https://github.com/lc/gau",
        "description": "getallurls: known URLs from the Wayback Machine, Common Crawl, OTX and URLScan.",
        "sourceLabel": "github · lc",
        "meta": [
          "★ 5.2k",
          "upd Oct 2026"
        ],
        "command": "gau --subs target.com > urls.txt"
      },
      {
        "index": "33",
        "kind": "CLI",
        "name": "waybackurls",
        "url": "https://github.com/tomnomnom/waybackurls",
        "description": "Pulls every URL the Wayback Machine has for a domain.",
        "sourceLabel": "github · tomnomnom",
        "meta": [
          "★ 4.6k",
          "upd Apr 2022"
        ],
        "command": "echo target.com | waybackurls"
      },
      {
        "index": "34",
        "kind": "CLI",
        "name": "waymore",
        "url": "https://github.com/xnl-h4ck3r/waymore",
        "description": "Goes further than waybackurls: more sources, and it can download archived responses too.",
        "sourceLabel": "github · xnl-h4ck3r",
        "meta": [
          "★ 2.8k",
          "upd Jun 2026"
        ],
        "command": "waymore -i target.com -mode U"
      },
      {
        "index": "35",
        "kind": "CLI",
        "name": "hakrawler",
        "url": "https://github.com/hakluke/hakrawler",
        "description": "Simple, fast crawler for URLs and JavaScript file locations.",
        "sourceLabel": "github · hakluke",
        "meta": [
          "★ 5.2k",
          "upd Aug 2026"
        ],
        "command": "echo https://target.com | hakrawler -subs"
      },
      {
        "index": "36",
        "kind": "CLI",
        "name": "GoSpider",
        "url": "https://github.com/jaeles-project/gospider",
        "description": "Fast web spider that also parses sitemap, robots.txt and JS files.",
        "sourceLabel": "github · jaeles-project",
        "meta": [
          "★ 3k",
          "upd Mar 2024"
        ],
        "command": "gospider -s https://target.com -d 2 -c 10"
      },
      {
        "index": "37",
        "kind": "CLI",
        "name": "urlfinder",
        "url": "https://github.com/projectdiscovery/urlfinder",
        "description": "Passive URL collection from many sources, by ProjectDiscovery.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 928",
          "upd Dec 2026"
        ],
        "command": "urlfinder -d target.com"
      },
      {
        "index": "38",
        "kind": "CLI",
        "name": "uro",
        "url": "https://github.com/s0md3v/uro",
        "description": "Declutters URL lists: drops duplicates, near-duplicates and boring static files.",
        "sourceLabel": "github · s0md3v",
        "meta": [
          "★ 1.6k",
          "upd Feb 2025"
        ],
        "command": "cat urls.txt | uro > clean.txt"
      },
      {
        "index": "39",
        "kind": "CLI",
        "name": "unfurl",
        "url": "https://github.com/tomnomnom/unfurl",
        "description": "Pulls parts out of URLs: domains, paths, parameter keys and values.",
        "sourceLabel": "github · tomnomnom",
        "meta": [
          "★ 1.3k",
          "upd Jul 2022"
        ],
        "command": "cat urls.txt | unfurl --unique keys"
      },
      {
        "index": "40",
        "kind": "CLI",
        "name": "gf",
        "url": "https://github.com/tomnomnom/gf",
        "description": "grep wrapper with saved patterns to pull likely XSS, SSRF or redirect params from URL lists.",
        "sourceLabel": "github · tomnomnom",
        "meta": [
          "★ 2.1k",
          "upd Jun 2020"
        ],
        "command": "cat urls.txt | gf redirect"
      }
    ]
  },
  {
    "id": "js",
    "number": "07",
    "title": "JS & secrets",
    "description": "JavaScript leaks routes, keys and internal hosts. Read it with tools, not by hand.",
    "tools": [
      {
        "index": "41",
        "kind": "CLI",
        "name": "LinkFinder",
        "url": "https://github.com/GerbenJavado/LinkFinder",
        "description": "Finds endpoints and their parameters inside JavaScript files.",
        "sourceLabel": "github · GerbenJavado",
        "meta": [
          "★ 4.5k",
          "upd Apr 2024"
        ],
        "command": "python3 linkfinder.py -i https://target.com/app.js -o cli"
      },
      {
        "index": "42",
        "kind": "CLI",
        "name": "SecretFinder",
        "url": "https://github.com/m4ll0k/SecretFinder",
        "description": "LinkFinder-based script that hunts API keys, tokens and other secrets in JS.",
        "sourceLabel": "github · m4ll0k",
        "meta": [
          "★ 2.6k",
          "upd May 2024"
        ],
        "command": "python3 SecretFinder.py -i https://target.com/app.js -o cli"
      },
      {
        "index": "43",
        "kind": "CLI",
        "name": "jsluice",
        "url": "https://github.com/BishopFox/jsluice",
        "description": "Bishop Fox's parser that extracts URLs, paths and secrets from JavaScript properly, via its syntax tree.",
        "sourceLabel": "github · BishopFox",
        "meta": [
          "★ 2k",
          "upd Jan 2024"
        ],
        "command": "jsluice urls app.js"
      },
      {
        "index": "44",
        "kind": "CLI",
        "name": "xnLinkFinder",
        "url": "https://github.com/xnl-h4ck3r/xnLinkFinder",
        "description": "Finds links and parameters in JS, HTML and Burp exports, and builds a target-specific wordlist.",
        "sourceLabel": "github · xnl-h4ck3r",
        "meta": [
          "★ 1.6k",
          "upd Mar 2026"
        ],
        "command": "xnLinkFinder -i https://target.com -sf target.com -o links.txt"
      },
      {
        "index": "45",
        "kind": "CLI",
        "name": "subjs",
        "url": "https://github.com/lc/subjs",
        "description": "Fetches JavaScript file URLs from a list of live hosts.",
        "sourceLabel": "github · lc",
        "meta": [
          "★ 873",
          "upd Jul 2025"
        ],
        "command": "cat live.txt | subjs"
      },
      {
        "index": "46",
        "kind": "CLI",
        "name": "sourcemapper",
        "url": "https://github.com/denandz/sourcemapper",
        "description": "Rebuilds original source code from exposed JavaScript source maps.",
        "sourceLabel": "github · denandz",
        "meta": [
          "★ 1.5k",
          "upd Jul 2026"
        ],
        "command": "sourcemapper -url https://target.com/main.js.map -output ./src"
      }
    ]
  },
  {
    "id": "params",
    "number": "08",
    "title": "Parameters",
    "description": "Hidden parameters are attack surface nobody documented. Find them before you fuzz them.",
    "tools": [
      {
        "index": "47",
        "kind": "CLI",
        "name": "Arjun",
        "url": "https://github.com/s0md3v/Arjun",
        "description": "Discovers hidden HTTP parameters by testing large name lists in few requests.",
        "sourceLabel": "github · s0md3v",
        "meta": [
          "★ 6.5k",
          "upd Feb 2025"
        ],
        "command": "arjun -u https://target.com/endpoint"
      },
      {
        "index": "48",
        "kind": "CLI",
        "name": "ParamSpider",
        "url": "https://github.com/devanshbatham/ParamSpider",
        "description": "Mines archived URLs for a domain and outputs the ones that take parameters.",
        "sourceLabel": "github · devanshbatham",
        "meta": [
          "★ 3.2k",
          "upd Mar 2026"
        ],
        "command": "paramspider -d target.com"
      },
      {
        "index": "49",
        "kind": "CLI",
        "name": "x8",
        "url": "https://github.com/Sh1Yo/x8",
        "description": "Rust hidden-parameter discovery tool, fast and accurate on tricky responses.",
        "sourceLabel": "github · Sh1Yo",
        "meta": [
          "★ 2.1k",
          "upd Sep 2024"
        ],
        "command": "x8 -u 'https://target.com/' -w params.txt"
      },
      {
        "index": "50",
        "kind": "Burp ext",
        "name": "Param Miner",
        "url": "https://github.com/PortSwigger/param-miner",
        "description": "PortSwigger's Burp extension that guesses unlinked parameters and headers; great for cache poisoning.",
        "sourceLabel": "github · PortSwigger",
        "meta": [
          "★ 1.5k",
          "upd Aug 2026"
        ]
      }
    ]
  },
  {
    "id": "fuzz",
    "number": "09",
    "title": "Content & fuzzing",
    "description": "Directories, files, API routes. Fast fuzzers plus good wordlists.",
    "tools": [
      {
        "index": "51",
        "kind": "CLI",
        "name": "ffuf",
        "url": "https://github.com/ffuf/ffuf",
        "description": "Fast web fuzzer for directories, vhosts, parameters, anything you can mark with FUZZ.",
        "sourceLabel": "github · ffuf",
        "meta": [
          "★ 17.2k",
          "upd Sep 2026"
        ],
        "command": "ffuf -u https://target.com/FUZZ -w words.txt -ac -mc all -fc 404"
      },
      {
        "index": "52",
        "kind": "CLI",
        "name": "feroxbuster",
        "url": "https://github.com/epi052/feroxbuster",
        "description": "Rust content discovery that recurses into found directories automatically.",
        "sourceLabel": "github · epi052",
        "meta": [
          "★ 8.2k",
          "upd Nov 2026"
        ],
        "command": "feroxbuster -u https://target.com -w words.txt"
      },
      {
        "index": "53",
        "kind": "CLI",
        "name": "dirsearch",
        "url": "https://github.com/maurosoria/dirsearch",
        "description": "Mature path brute-forcer with a good built-in wordlist and extension handling.",
        "sourceLabel": "github · maurosoria",
        "meta": [
          "★ 15.2k",
          "upd Dec 2026"
        ],
        "command": "dirsearch -u https://target.com -e php,bak,zip"
      },
      {
        "index": "54",
        "kind": "CLI",
        "name": "gobuster",
        "url": "https://github.com/OJ/gobuster",
        "description": "Brute-forces directories, DNS subdomains, vhosts and cloud buckets.",
        "sourceLabel": "github · OJ",
        "meta": [
          "★ 14.4k",
          "upd Jan 2026"
        ],
        "command": "gobuster dir -u https://target.com -w words.txt"
      },
      {
        "index": "55",
        "kind": "CLI",
        "name": "Kiterunner",
        "url": "https://github.com/assetnote/kiterunner",
        "description": "Assetnote's API route discovery: sends real-world API requests, not just paths.",
        "sourceLabel": "github · assetnote",
        "meta": [
          "★ 3.3k",
          "upd May 2021"
        ],
        "command": "kr scan https://target.com -w routes-large.kite"
      },
      {
        "index": "56",
        "kind": "App",
        "name": "Burp Suite",
        "url": "https://portswigger.net/burp",
        "description": "The intercepting proxy most hunters work in: repeater, intruder and a huge extension store.",
        "sourceLabel": "portswigger.net",
        "meta": []
      },
      {
        "index": "57",
        "kind": "App",
        "name": "Caido",
        "url": "https://caido.io",
        "description": "Lightweight, modern web security proxy written in Rust.",
        "sourceLabel": "caido.io",
        "meta": []
      },
      {
        "index": "58",
        "kind": "App",
        "name": "ZAP",
        "url": "https://github.com/zaproxy/zaproxy",
        "description": "Open-source intercepting proxy and active scanner, born as an OWASP flagship project.",
        "sourceLabel": "github · zaproxy",
        "meta": [
          "★ 16.4k",
          "upd Dec 2026"
        ]
      }
    ]
  },
  {
    "id": "vuln",
    "number": "10",
    "title": "Vuln scanning",
    "description": "Templates and focused scanners for the quick wins: takeovers, misconfigs, XSS, CORS, SQLi.",
    "tools": [
      {
        "index": "59",
        "kind": "CLI",
        "name": "nuclei",
        "url": "https://github.com/projectdiscovery/nuclei",
        "description": "Template-based scanner. Thousands of community checks for CVEs, misconfigs and exposures.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 33.6k",
          "upd Dec 2026"
        ],
        "command": "nuclei -l live.txt -s medium,high,critical"
      },
      {
        "index": "60",
        "kind": "Dataset",
        "name": "nuclei-templates",
        "url": "https://github.com/projectdiscovery/nuclei-templates",
        "description": "The community template library nuclei runs. Read them to learn what to look for.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 13.5k",
          "upd Dec 2026"
        ],
        "command": "nuclei -update-templates"
      },
      {
        "index": "61",
        "kind": "CLI",
        "name": "Dalfox",
        "url": "https://github.com/hahwul/dalfox",
        "description": "Parameter analysis and XSS scanner with DOM checks and blind XSS support.",
        "sourceLabel": "github · hahwul",
        "meta": [
          "★ 5.4k",
          "upd Dec 2026"
        ],
        "command": "dalfox file urls.txt"
      },
      {
        "index": "62",
        "kind": "CLI",
        "name": "sqlmap",
        "url": "https://github.com/sqlmapproject/sqlmap",
        "description": "Automatic SQL injection detection and exploitation. Mind the program rules.",
        "sourceLabel": "github · sqlmapproject",
        "meta": [
          "★ 39.2k",
          "upd Dec 2026"
        ],
        "command": "sqlmap -u 'https://target.com/item?id=1' --batch"
      },
      {
        "index": "63",
        "kind": "CLI",
        "name": "subzy",
        "url": "https://github.com/PentestPad/subzy",
        "description": "Checks a subdomain list for takeover fingerprints.",
        "sourceLabel": "github · PentestPad",
        "meta": [
          "★ 1.6k",
          "upd Sep 2024"
        ],
        "command": "subzy run --targets subs.txt"
      },
      {
        "index": "64",
        "kind": "Dataset",
        "name": "can-i-take-over-xyz",
        "url": "https://github.com/EdOverflow/can-i-take-over-xyz",
        "description": "The reference list of which services are vulnerable to subdomain takeover, and how.",
        "sourceLabel": "github · EdOverflow",
        "meta": [
          "★ 5.9k",
          "upd Feb 2025"
        ]
      },
      {
        "index": "65",
        "kind": "CLI",
        "name": "interactsh",
        "url": "https://github.com/projectdiscovery/interactsh",
        "description": "Out-of-band interaction server for catching blind SSRF, XXE and RCE callbacks.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 4.7k",
          "upd Dec 2026"
        ],
        "command": "interactsh-client"
      }
    ]
  },
  {
    "id": "cloud",
    "number": "11",
    "title": "Cloud & buckets",
    "description": "Storage buckets and cloud assets named after the target, open or misconfigured.",
    "tools": [
      {
        "index": "66",
        "kind": "CLI",
        "name": "cloud_enum",
        "url": "https://github.com/initstring/cloud_enum",
        "description": "Enumerates public AWS, Azure and GCP resources built from a keyword.",
        "sourceLabel": "github · initstring",
        "meta": [
          "★ 2.2k",
          "upd Oct 2026"
        ],
        "command": "python3 cloud_enum.py -k target"
      },
      {
        "index": "67",
        "kind": "CLI",
        "name": "S3Scanner",
        "url": "https://github.com/sa7mon/S3Scanner",
        "description": "Finds open S3-compatible buckets and dumps what's readable.",
        "sourceLabel": "github · sa7mon",
        "meta": [
          "★ 3.2k",
          "upd Jul 2026"
        ],
        "command": "s3scanner -bucket target-assets"
      },
      {
        "index": "68",
        "kind": "Web",
        "name": "GrayHatWarfare",
        "url": "https://buckets.grayhatwarfare.com",
        "description": "Searchable index of open cloud buckets and the files inside them.",
        "sourceLabel": "buckets.grayhatwarfare.com",
        "meta": []
      }
    ]
  },
  {
    "id": "code",
    "number": "12",
    "title": "GitHub & code leaks",
    "description": "Employees push keys and internal hostnames to public repos. Search them, then verify what you find.",
    "tools": [
      {
        "index": "69",
        "kind": "CLI",
        "name": "TruffleHog",
        "url": "https://github.com/trufflesecurity/trufflehog",
        "description": "Finds, classifies and verifies leaked credentials in git, GitHub orgs, S3 and more.",
        "sourceLabel": "github · trufflesecurity",
        "meta": [
          "★ 29.9k",
          "upd Dec 2026"
        ],
        "command": "trufflehog github --org=target --only-verified"
      },
      {
        "index": "70",
        "kind": "CLI",
        "name": "Gitleaks",
        "url": "https://github.com/gitleaks/gitleaks",
        "description": "Fast secret scanner for git repos, directories and stdin.",
        "sourceLabel": "github · gitleaks",
        "meta": [
          "★ 31.7k",
          "upd Oct 2026"
        ],
        "command": "gitleaks git -v ./repo"
      },
      {
        "index": "71",
        "kind": "Web",
        "name": "GitHub code search",
        "url": "https://github.com/search?type=code",
        "description": "Search every public repo. Try the target's domain with words like password, token or internal.",
        "sourceLabel": "github.com",
        "meta": [],
        "command": "\"target.com\" password"
      },
      {
        "index": "72",
        "kind": "CLI",
        "name": "git-hound",
        "url": "https://github.com/tillson/git-hound",
        "description": "Searches GitHub for exposed API keys tied to a domain or pattern.",
        "sourceLabel": "github · tillson",
        "meta": [
          "★ 1.5k",
          "upd Nov 2025"
        ]
      }
    ]
  },
  {
    "id": "engines",
    "number": "13",
    "title": "Search engines",
    "description": "Internet-wide scan data. Find hosts, certs and exposed services without scanning yourself.",
    "tools": [
      {
        "index": "73",
        "kind": "Web",
        "name": "Shodan",
        "url": "https://www.shodan.io",
        "description": "Search engine for internet-connected devices and services.",
        "sourceLabel": "shodan.io",
        "meta": [],
        "command": "ssl.cert.subject.cn:\"target.com\""
      },
      {
        "index": "74",
        "kind": "Web",
        "name": "Censys",
        "url": "https://censys.com",
        "description": "Internet-wide scan data on hosts and certificates.",
        "sourceLabel": "censys.com",
        "meta": []
      },
      {
        "index": "75",
        "kind": "Web",
        "name": "FOFA",
        "url": "https://en.fofa.info",
        "description": "Cyberspace mapping engine with strong coverage of Asian infrastructure.",
        "sourceLabel": "en.fofa.info",
        "meta": []
      },
      {
        "index": "76",
        "kind": "Web",
        "name": "ZoomEye",
        "url": "https://www.zoomeye.ai",
        "description": "Cyberspace search engine for hosts, services and web components.",
        "sourceLabel": "zoomeye.ai",
        "meta": []
      },
      {
        "index": "77",
        "kind": "Web",
        "name": "Netlas",
        "url": "https://netlas.io",
        "description": "Searchable scans of hosts, DNS, WHOIS and certificates.",
        "sourceLabel": "netlas.io",
        "meta": []
      },
      {
        "index": "78",
        "kind": "Web",
        "name": "LeakIX",
        "url": "https://leakix.net",
        "description": "Indexes exposed services and the leaks found on them.",
        "sourceLabel": "leakix.net",
        "meta": []
      },
      {
        "index": "79",
        "kind": "Web",
        "name": "urlscan.io",
        "url": "https://urlscan.io",
        "description": "Scans and archives how websites load: requests, domains, scripts.",
        "sourceLabel": "urlscan.io",
        "meta": []
      },
      {
        "index": "80",
        "kind": "CLI",
        "name": "uncover",
        "url": "https://github.com/projectdiscovery/uncover",
        "description": "Queries Shodan, Censys, FOFA and more from one CLI with your own keys.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 3.1k",
          "upd Dec 2026"
        ],
        "command": "uncover -q 'ssl:\"target.com\"' -e shodan,censys"
      }
    ]
  },
  {
    "id": "auto",
    "number": "14",
    "title": "Automation",
    "description": "Frameworks that chain the whole workflow, and the glue that keeps it running.",
    "tools": [
      {
        "index": "81",
        "kind": "Framework",
        "name": "reconFTW",
        "url": "https://github.com/six2dez/reconftw",
        "description": "One script that runs the whole recon chain: subdomains, probing, URLs, JS, vuln checks.",
        "sourceLabel": "github · six2dez",
        "meta": [
          "★ 8.4k",
          "upd Oct 2026"
        ],
        "command": "./reconftw.sh -d target.com -r"
      },
      {
        "index": "82",
        "kind": "Framework",
        "name": "BBOT",
        "url": "https://github.com/blacklanternsecurity/bbot",
        "description": "Black Lantern Security's recursive OSINT and recon engine with presets.",
        "sourceLabel": "github · blacklanternsecurity",
        "meta": [
          "★ 11.5k",
          "upd Nov 2026"
        ],
        "command": "bbot -t target.com -p subdomain-enum"
      },
      {
        "index": "83",
        "kind": "Framework",
        "name": "Osmedeus",
        "url": "https://github.com/j3ssie/osmedeus",
        "description": "Workflow engine for running recon and scanning pipelines at scale.",
        "sourceLabel": "github · j3ssie",
        "meta": [
          "★ 6.7k",
          "upd Nov 2026"
        ]
      },
      {
        "index": "84",
        "kind": "Framework",
        "name": "Axiom",
        "url": "https://github.com/pry0cc/axiom",
        "description": "Spins up a fleet of cloud boxes and spreads your scans across them.",
        "sourceLabel": "github · pry0cc",
        "meta": [
          "★ 4.4k",
          "upd Sep 2024"
        ],
        "command": "axiom-scan subs.txt -m httpx -o live.txt"
      },
      {
        "index": "85",
        "kind": "CLI",
        "name": "anew",
        "url": "https://github.com/tomnomnom/anew",
        "description": "Appends only new lines to a file. The glue for diffing recon runs.",
        "sourceLabel": "github · tomnomnom",
        "meta": [
          "★ 1.7k",
          "upd Mar 2022"
        ],
        "command": "subfinder -d target.com -silent | anew subs.txt"
      },
      {
        "index": "86",
        "kind": "CLI",
        "name": "notify",
        "url": "https://github.com/projectdiscovery/notify",
        "description": "Sends tool output to Slack, Discord or Telegram when something new shows up.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.6k",
          "upd Nov 2026"
        ],
        "command": "nuclei -l live.txt -silent | notify"
      },
      {
        "index": "87",
        "kind": "CLI",
        "name": "pdtm",
        "url": "https://github.com/projectdiscovery/pdtm",
        "description": "Installs and updates every ProjectDiscovery tool with one command.",
        "sourceLabel": "github · projectdiscovery",
        "meta": [
          "★ 1.2k",
          "upd Dec 2026"
        ],
        "command": "pdtm -ia"
      }
    ]
  },
  {
    "id": "words",
    "number": "15",
    "title": "Wordlists & payloads",
    "description": "The fuzzer is only as good as the list you feed it.",
    "tools": [
      {
        "index": "88",
        "kind": "Wordlist",
        "name": "SecLists",
        "url": "https://github.com/danielmiessler/SecLists",
        "description": "The standard collection: discovery paths, DNS names, params, fuzzing payloads.",
        "sourceLabel": "github · danielmiessler",
        "meta": [
          "★ 75.2k",
          "upd Dec 2026"
        ]
      },
      {
        "index": "89",
        "kind": "Wordlist",
        "name": "Assetnote Wordlists",
        "url": "https://wordlists.assetnote.io",
        "description": "Wordlists generated from real internet data, refreshed regularly, including API routes.",
        "sourceLabel": "wordlists.assetnote.io",
        "meta": []
      },
      {
        "index": "90",
        "kind": "Wordlist",
        "name": "OneListForAll",
        "url": "https://github.com/six2dez/OneListForAll",
        "description": "One combined, deduplicated wordlist for web fuzzing.",
        "sourceLabel": "github · six2dez",
        "meta": [
          "★ 3.3k",
          "upd Mar 2026"
        ]
      },
      {
        "index": "91",
        "kind": "Wordlist",
        "name": "n0kovo_subdomains",
        "url": "https://github.com/n0kovo/n0kovo_subdomains",
        "description": "Subdomain wordlist built from TLS certificates scraped across the IPv4 space.",
        "sourceLabel": "github · n0kovo",
        "meta": [
          "★ 853",
          "upd Apr 2023"
        ]
      },
      {
        "index": "92",
        "kind": "Wordlist",
        "name": "PayloadsAllTheThings",
        "url": "https://github.com/swisskyrepo/PayloadsAllTheThings",
        "description": "Payloads and bypasses for every major web bug class.",
        "sourceLabel": "github · swisskyrepo",
        "meta": [
          "★ 83.3k",
          "upd Dec 2026"
        ]
      }
    ]
  },
  {
    "id": "programs",
    "number": "16",
    "title": "Programs & learning",
    "description": "Where to find programs with a scope, and where to learn from real reports.",
    "tools": [
      {
        "index": "93",
        "kind": "Platform",
        "name": "HackerOne",
        "url": "https://hackerone.com/bug-bounty-programs",
        "description": "The biggest bug bounty platform. Its Hacktivity feed shows disclosed reports.",
        "sourceLabel": "hackerone.com",
        "meta": []
      },
      {
        "index": "94",
        "kind": "Platform",
        "name": "Bugcrowd",
        "url": "https://bugcrowd.com/engagements",
        "description": "Crowdsourced programs and VDPs with clear scope pages.",
        "sourceLabel": "bugcrowd.com",
        "meta": []
      },
      {
        "index": "95",
        "kind": "Platform",
        "name": "Intigriti",
        "url": "https://www.intigriti.com/researchers/bug-bounty-programs",
        "description": "European bug bounty platform with public programs and monthly challenges.",
        "sourceLabel": "intigriti.com",
        "meta": []
      },
      {
        "index": "96",
        "kind": "Platform",
        "name": "YesWeHack",
        "url": "https://yeswehack.com/programs",
        "description": "European platform with public programs and a free training Dojo.",
        "sourceLabel": "yeswehack.com",
        "meta": []
      },
      {
        "index": "97",
        "kind": "Learn",
        "name": "PortSwigger Web Security Academy",
        "url": "https://portswigger.net/web-security",
        "description": "Free labs for every web bug class, by the makers of Burp.",
        "sourceLabel": "portswigger.net",
        "meta": []
      },
      {
        "index": "98",
        "kind": "Learn",
        "name": "Pentester Land writeups",
        "url": "https://pentester.land/writeups/",
        "description": "Index of public bug bounty writeups, searchable by bug type and program.",
        "sourceLabel": "pentester.land",
        "meta": []
      },
      {
        "index": "99",
        "kind": "Learn",
        "name": "Resources for beginner hunters",
        "url": "https://github.com/nahamsec/Resources-for-Beginner-Bug-Bounty-Hunters",
        "description": "NahamSec's curated path of courses, tools and talks for getting started.",
        "sourceLabel": "github · nahamsec",
        "meta": [
          "★ 12.4k",
          "upd Jul 2024"
        ]
      },
      {
        "index": "100",
        "kind": "Learn",
        "name": "HowToHunt",
        "url": "https://github.com/KathanP19/HowToHunt",
        "description": "Step-by-step methodology notes for hunting each vulnerability class.",
        "sourceLabel": "github · KathanP19",
        "meta": [
          "★ 7.4k",
          "upd Oct 2026"
        ]
      }
    ]
  }
];
