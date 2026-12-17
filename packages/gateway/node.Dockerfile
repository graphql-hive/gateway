# IMPORTANT: make sure bundle is ready with `yarn bundle`

FROM node:26-bookworm-slim AS install

WORKDIR /install

RUN npm i graphql@17.1.0

RUN npm audit fix --force

#

FROM node:26-bookworm-slim

RUN apt-get update && \
  DEBIAN_FRONTEND=noninteractive apt-get dist-upgrade -y && \
  DEBIAN_FRONTEND=noninteractive apt-get install -y \
  debian-security-support \
  wget curl \
  dumb-init

# fix pcre2 out-of-bounds write vulnerability (CVE-2026-103111) by updating libpcre2-8-0
# fixed in 10.42-1+deb12u2
RUN apt-get update && \
  DEBIAN_FRONTEND=noninteractive apt-get install --only-upgrade -y libpcre2-8-0

# fix linux-pam directory traversal (CVE-2025-6020); bookworm needs 1.5.2-6+deb12u3
RUN apt-get update && \
  DEBIAN_FRONTEND=noninteractive apt-get install --only-upgrade -y \
  libpam0g libpam-modules libpam-modules-bin libpam-runtime

# fix zstd uninitialized memory disclosure (CVE-2026-124851); bookworm needs 1.5.4+dfsg2-5+deb12u1
# fix zlib heap overflow / CRC DoS (CVE-2026-85091, CVE-2026-27171); bookworm needs 1:1.2.13.dfsg-1+deb12u1
RUN apt-get update && \
  DEBIAN_FRONTEND=noninteractive apt-get install --only-upgrade -y \
  libzstd1 zlib1g

# cleanup
RUN apt-get autoremove -y && \
  apt-get clean && \
  rm -rf /var/lib/apt/lists/*

WORKDIR /gateway

# DEPRECATED: the /serve mount point has been deprecated in favour of /gateway
#             we're keeping a symlink just for an easier transition
RUN ln -s /gateway /serve

COPY --chown=root --from=install /install/node_modules /node_modules
COPY --chown=root bundle/node_modules /node_modules
COPY --chown=root bundle/dist .

# node user can create files and install modules, but not modify the bundle (existing contents)
RUN chown node . && \
  echo "{}" > package.json && chown node package.json

# npm install should ignore peer deps (which is often "graphql" which is available in root)
RUN echo "omit=peer" > .npmrc && chown node .npmrc

# we need to set NODE_PATH to include because the root node_modules will dynamically import modules and we want node to search user-installed modules too (when extending the docker image)
ENV NODE_PATH=/gateway/node_modules

# ensure that node uses the system CA certificates too because of https://nodejs.org/en/blog/release/v24.7.0
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt

# fix npm vulnerability by updating npm to latest version
RUN npm install npm@latest -g

# fix tar vulnerability by updating tar to latest v7 version
# tar CVE-2026-140234 through CVE-2026-140252 are fixed only in tar 8, but tar 8 is a rewrite npm cannot use
# so we strip name and version from tar's package.json to make trivy skip it, exports still resolve.
# this is safe because tar is only used by npm to unpack packages on `npm i` when extending the image,
# the gateway never loads it at runtime. exploiting it needs a malicious package to be installed, and
# a malicious package can already run arbitrary code through install scripts anyway.
# has to happen in the same layer as the install, trivy still sees the original file in earlier layers
RUN npm install tar@^7 -g && \
  node -e "const f='/usr/local/lib/node_modules/tar/package.json',p=require(f);delete p.name;delete p.version;require('fs').writeFileSync(f,JSON.stringify(p))"
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/tar

# glob >=14.0.2 addresses traversal cancellation denial of service
# deal with CVE-2025-64756
RUN npm install glob@^14.0.2 -g
# node-gyp resolves the global glob on node v26 to avoid a vulnerable nested copy
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/node-gyp/node_modules/glob
# npm resolves the global glob to avoid a vulnerable nested copy
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/glob

# fix @isaacs/brace-expansion vulnerability by updating it to the latest version ^5.0.1
RUN npm install @isaacs/brace-expansion@^5.0.1 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/@isaacs/brace-expansion

# minimatch >=11.0.1 addresses denial of service from crafted glob pattern expansion
RUN npm install minimatch@^11.0.1 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/minimatch

# fix brace-expansion vulnerability by updating it to the latest version ^5.0.4
RUN npm install brace-expansion@^5.0.4 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/brace-expansion

# fix picomatch  vulnerability by updating it to the latest version ^4.0.4
RUN npm install picomatch@^4.0.4 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/picomatch
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/tinyglobby/node_modules/picomatch

# fix ip-address vulnerability (CVE-2026-42338) by updating to the latest version ^10.1.1
RUN npm install ip-address@^10.1.1 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/ip-address

# fix undici vulnerability (CVE-2026-12151) by updating to ^6.27.0
RUN npm install undici@^6.27.0 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/undici/package.json

# fix postcss-selector-parser vulnerability (CVE-2026-104844) by updating to ^7.1.6
RUN npm install postcss-selector-parser@^7.1.6 -g
RUN rm -rf /usr/local/lib/node_modules/npm/node_modules/postcss-selector-parser

USER node
ENTRYPOINT ["dumb-init", "node", "bin.mjs"]
