# lms-githubaction-library
Library of github action workflows

## Release Instructions

```
# substitute in the correct version for this specific tag
git tag -a -m"tagging action release" v1.0.X

# always tag with just the major version to update to the latest
git tag -a -m"tagging action release" v1 --force

git push --tags --force
```

## Usage

### Release Job

See [release.yml](.github/workflows/release.yml) for the various `inputs` this action supports (or [below](#inputs)).

```yml
# Description
# -----------
# This workflow builds and releases the maven artifact
#
# Setup
# -----
# 1. Create the following secrets inside GitHub:
#    - LMS_GIT_CONFIG (Base64 encoded .gitconfig file)

name: Maven Release

on:
  workflow_dispatch:
jobs:
  release:
    uses: iu-uits-lt/lms-githubaction-library/.github/workflows/release.yml@v1
    with:
      java_version: 25
    secrets:
      LMS_GIT_CONFIG: ${{ secrets.LMS_GIT_CONFIG }}

```

#### Inputs

| Input | Required? | Default | Description |
| ----- | --------- | ------- | ----------- |
| `java_version` | `true` | `"25"` | Java version to use |

#### Secrets

| Secret | Description |
| ----- | --------- |
| `LMS_GIT_CONFIG` | BBase64 encoded .gitconfig file |

### Deploy Job

See [kube-deploy.yml](.github/workflows/kube-deploy.yml) for the various `inputs` this action supports (or [below](#inputs-1)).

It's assumed that the project in question has in its pom, a profile for `build-image` which will generate and push a Dockerfile to the image registry.

```yml
# Description
# -----------
# This workflow builds and releases the Docker image to Harbor, then deploys out to the kubernetes environment.
#
# Setup
# -----
# 1. Create the following secrets inside GitHub:
#    - LMS_GH_TOKEN (Personal access token for the lmsgit user that has read access to other repositories)
#    - LMS_MAVEN_SETTINGS (Base64 encoded settings.xml file)
#    - LMS_REGISTRY_PASSWORD (Registry password - push access)
#    - LMS_REGISTRY_USERNAME (Registry username)
# 2. Create the following environments, representative of the deployments:
#    - reg
#    - stg
#    - prd
# 3. Create the following secrets in each of the above environments
#    - LMS_KUBECONFIG_DEPLOYER (Base64 encoded kubernetes deployment service account for the appropriate cluster)
# 4. Create the following variables in each of the above environment
#    - DOCKER_TAG (tag name for the docker image that will be deployed i.e. stable, unstable-reg, etc)
# 5. Create the following variables in the repository
#    - IMAGE_REPO_NAME (Harbor registry name where the docker image will be pushed)
#    - DEPLOY_DIR (Directory where the helm deployment files can be found)
#    - JAR_FILE (Name of the application jar file)
#    - K8S_RELEASE_PREFIX (Kubernetes release name prefix for the deployed application)
#    - BUILD_PROFILES (Comma separated list of maven build profiles that need to be activated)

name: Build and Deploy

on:
  workflow_dispatch:
    inputs:
      server_env:
        type: environment
        required: true
        description: Select deployment env
        default: reg
      helm_deployer_branch:
        required: true
        description: Indicate the branch that contains the helm deployment files
        default: develop

jobs:
  mvn_build_deploy:
    uses: iu-uits-lt/lms-githubaction-library/.github/workflows/kube-deploy.yml@v1
    with:
      java_version: 25
      server_env: ${{ github.event.inputs.server_env }}
      helm_deployer_branch: ${{ github.event.inputs.helm_deployer_branch }}
    secrets:
      LMS_MAVEN_SETTINGS: ${{ secrets.LMS_MAVEN_SETTINGS }}
      LMS_GH_TOKEN: ${{ secrets.LMS_GH_TOKEN }}
      LMS_REGISTRY_USERNAME: ${{ secrets.LMS_REGISTRY_USERNAME }}
      LMS_REGISTRY_PASSWORD: ${{ secrets.LMS_REGISTRY_PASSWORD }}
      LMS_KUBECONFIG_DEPLOYER: ${{ secrets.LMS_KUBECONFIG_DEPLOYER }}

```

#### Inputs

| Input | Required? | Default | Description |
| ----- | --------- | ------- | ----------- |
| `java_version` | `true` | `"25"` | Java version to use |
| `server_env` | `true` | `"reg"` | Environment to deploy to |
| `helm_deployer_branch` | `true` | `"develop"` | Branch that contains the helm deployment files |

#### Secrets

| Secret | Description |
| ----- | ----------- |
| `LMS_MAVEN_SETTINGS` | Base64 encoded settings.xml file for Maven |
| `LMS_GH_TOKEN` | GitHub token for repository access |
| `LMS_REGISTRY_USERNAME` | Username for Docker registry |
| `LMS_REGISTRY_PASSWORD` | Password for Docker registry |
| `LMS_KUBECONFIG_DEPLOYER` | Base64 encoded kubeconfig file for deployment |

### Maven Tests Job

See [maven.yml](.github/workflows/maven.yml) for the various `inputs` this action supports (or [below](#inputs-2)).

```yml
# This workflow will build a Java project with Maven, and cache/restore any dependencies to improve the workflow execution time
# For more information see: https://help.github.com/actions/language-and-framework-guides/building-and-testing-java-with-maven

name: Java CI with Maven

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    uses: iu-uits-lt/lms-githubaction-library/.github/workflows/maven.yml@v1
    with:
      java_version: 25

```

#### Inputs

| Input | Required? | Default | Description |
| ----- | --------- | ------- | ----------- |
| `java_version` | `true` | `"25"` | Java version to use |

#### Secrets

None

### CodeQL Analysis Job

See [codeql-analysis.yml](.github/workflows/codeql-analysis.yml) for the various `inputs` this action supports (or [below](#inputs-3)).

```yml
# For most projects, this workflow file will not need changing; you simply need
# to commit it to your repository.
#
# You may wish to alter this file to override the set of languages analyzed,
# or to provide custom queries or build logic.
#
# ******** NOTE ********
# We have attempted to detect the languages in your repository. Please check
# the `language` matrix defined below to confirm you have the correct set of
# supported CodeQL languages.
#
name: "CodeQL"

on:
  push:
    branches: [ main ]
  pull_request:
    # The branches below must be a subset of the branches above
    branches: [ main ]

jobs:
  analyze:
    uses: iu-uits-lt/lms-githubaction-library/.github/workflows/codeql-analysis.yml@v1
    with:
      java_version: 25
      languages: "[ 'java', 'javascript' ]"

```

#### Inputs

| Input | Required? | Default | Description |
| ----- | --------- | ------- | ----------- |
| `java_version` | `true` | `"25"` | Java version to use |
| `languages` | `false` | `["java","javascript"]` | Languages to perform analysis on |

#### Secrets

None

### AFTs Job

See [afts.yml](.github/workflows/afts.yml) for the various `inputs` this workflow supports (or [below](#inputs-4)).

Runs a tool's Automated Functional Tests (Java / Cucumber / [lms-afts](https://github.com/indiana-university/lms-embedded-services/tree/main/afts)) against a Selenium Grid (hub plus Chrome and Firefox nodes, run as service containers), then runs [publish-aft-results](#publish-aft-results-action):
check-run annotations, the `aft-results` artifact the AFT dashboard collects, scenario counts, and an optional Teams notification.

Reusable workflows can't be scheduled, so the calling workflow owns the triggers and passes the browser and tags through. Scheduled (and push) runs use `scheduled_tags` (`@nightly`); a manual run uses `tags`, and a blank `tags` runs everything. Commas in `tags` mean "or".

The tests are run with `mvn -B -V <maven_args> clean test -Dafts.browser=<browser> -Dafts.headless=true [-Dcucumber.filter.tags=<tags>]`, with `AFTS_DRIVER_MODE=remote` and `AFTS_SELENIUM_GRID_URL=http://selenium-hub:4444/wd/hub` set. They must write Cucumber JSON to `<report_dir>/cucumber.json`.

```yml
# Description
# -----------
# This workflow runs the tool's AFTs and publishes the results for the AFT dashboard.
#
# Setup
# -----
# 1. Create the following secrets inside GitHub:
#    - LMS_MAVEN_SETTINGS (Base64 encoded settings.xml file)
#    - VAULT_APPROLE_ID / VAULT_SECRET_ID (Vault approle used to read the test user password)
#    - NOTIFICATION_WEBHOOK (Teams Workflows webhook), optional

name: Launch AFTs

on:
  workflow_dispatch:
    inputs:
      use_browser:
        type: choice
        options: [ chrome, firefox ]
        default: firefox
      tags:
        description: 'Cucumber tags (blank runs everything)'
        type: string
        default: '@nightly'
  schedule:
    - cron: '12 03 * * MON-FRI'

jobs:
  afts:
    permissions:
      contents: read
      checks: write
    uses: indiana-university/lms-githubaction-library/.github/workflows/afts.yml@v1
    with:
      maven_args: '-P afts'
      browser: ${{ inputs.use_browser }}
      tags: ${{ inputs.tags }}
      notification_title: ${{ vars.NOTIFICATION_TITLE }}
    secrets:
      LMS_MAVEN_SETTINGS: ${{ secrets.LMS_MAVEN_SETTINGS }}
      VAULT_APPROLE_ID: ${{ secrets.VAULT_APPROLE_ID }}
      VAULT_SECRET_ID: ${{ secrets.VAULT_SECRET_ID }}
      NOTIFICATION_WEBHOOK: ${{ secrets.NOTIFICATION_WEBHOOK }}
```

To show the tool on the AFT dashboard, add it to the dashboard's `tools.json` with `host: github.com` and `workflow` set to the **calling** workflow's file name (e.g. `afts.yml`).

:warning: Artifacts of a public repository can be downloaded by anyone signed in to GitHub. The `aft-results` and `cucumber-html-report` artifacts can contain screenshots and test user names; set `upload_html_report: false` if that matters.

#### Inputs

| Input | Required? | Default | Description |
| ----- | --------- | ------- | ----------- |
| `java_version` | `false` | `"25"` | Java version (selects the `maven:3-eclipse-temurin-<version>` image) |
| `maven_args` | `false` | `""` | Extra Maven arguments, split on whitespace (e.g. `-P afts` or `-f afts/pom.xml`) |
| `report_dir` | `false` | `"target/cucumber-reports"` | Folder the Cucumber reports are written to |
| `environment` | `false` | `"snd"` | Sets `SPRING_PROFILES_ACTIVE` and `APP_ENV`; shown on the dashboard |
| `browser` | `false` | `"firefox"` | `chrome` or `firefox`; blank means `firefox` |
| `tags` | `false` | `""` | Cucumber tags for a manual run; blank runs everything |
| `scheduled_tags` | `false` | `"@nightly"` | Cucumber tags for every other trigger |
| `selenium_version` | `false` | `"4.54"` | Tag of the `selenium/hub` and `selenium/node-*` images |
| `vault_uri` | `false` | `"https://vault-test.uits.iu.edu"` | Vault server the tests read secrets from |
| `http_proxy` / `https_proxy` | `false` | IU proxy | Proxy for the test container and, through lms-afts `afts.proxy.*`, the browsers; blank for none |
| `browser_no_proxy` | `false` | `"localhost,127.0.0.1,.apps-test.iu.edu,.apps.iu.edu"` | Hosts the browsers reach directly. Keep it to IU-internal hosts: `.iu.edu` also matches CloudFront-hosted `fonts.iu.edu`, and every page then stalls ~30 s |
| `upload_html_report` | `false` | `true` | Upload `cucumber.html` as a `cucumber-html-report` artifact |
| `retention_days` | `false` | `14` | How long GitHub keeps the artifacts |
| `notification_title` | `false` | calling workflow name | Text of the run link in the notification |
| `runs_on` | `false` | `"self-hosted"` | Runner label |
| `timeout_minutes` | `false` | `90` | Job timeout |

#### Secrets

| Secret | Description |
| ----- | --------- |
| `LMS_MAVEN_SETTINGS` | Base64 encoded settings.xml file for Maven (required) |
| `VAULT_APPROLE_ID` / `VAULT_SECRET_ID` | Vault approle that can read the AFT secrets |
| `NOTIFICATION_WEBHOOK` | Teams Workflows webhook; omit to skip the notification |

#### Outputs

`result` (`passed` / `failed` / `error`), `passed-scenarios`, `failed-scenarios`, `total-scenarios`.

### Publish AFT Results (action)

See [publish-aft-results/action.yml](publish-aft-results/action.yml). A composite action, used as a step: the AFTs job above calls it, so only use it directly when you run the AFTs in your own job. It is the github.com copy of the action in the GHES library (the differences are `upload-artifact@v4` and the notify path), so keep the two in step.

```yml
      - name: Publish AFT results
        if: always()
        uses: indiana-university/lms-githubaction-library/publish-aft-results@v1
        with:
          report-path: target/cucumber-reports/cucumber.json
          environment: snd
          test-outcome: ${{ steps.run_tests.outcome }}
          notification-webhook-url: ${{ secrets.NOTIFICATION_WEBHOOK }}
```

The job needs `checks: write` for the annotations. Inputs and outputs are listed at the top of the action file.

### Notify (action)

See [notify/README.md](notify/README.md). Sends a message to a Teams Workflows webhook as an Adaptive Card. github.com copy of the GHES library's `notify` action (which replaced the standalone `lms-githubaction-notify`); keep the two in step. After changing `notify/index.js`, rebuild `notify/dist/` before tagging.

```yml
      - name: Send notification
        if: always()
        uses: indiana-university/lms-githubaction-library/notify@v1
        with:
          webhook-url: ${{ secrets.NOTIFICATION_WEBHOOK }}
          notification-message: "&#x2705; [My job > #${{ github.run_id }}](${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}) passed."
```
