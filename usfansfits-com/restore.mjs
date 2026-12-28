import {execFileSync} from 'node:child_process'
execFileSync('sha256sum',['-c','assets/SHA256SUMS','--quiet'],{stdio:'inherit'})
execFileSync('bash',['-ec','set -o pipefail; cat assets/website.part??? | tar -xzf - --no-same-owner -C public'],{stdio:'inherit'})
