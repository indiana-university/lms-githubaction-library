# Webhook Notification Action

This action is used to send a notification via a webhook.

The message is sent as an Adaptive Card, the format expected by the MS Teams Workflows template
"Post to a channel when a webhook request is received". (The retired Office 365 incoming webhook connectors are no longer supported.)

The message supports Adaptive Card markdown (e.g. `[text](url)` links). Numeric HTML entities such as `&#x274C;` are
converted to their characters, though you can also use the emoji directly.

:warning: A Teams Workflow replies `202 Accepted` as soon as it receives the request, so a successful step does not
guarantee the message was posted. If nothing shows up in the channel, check the workflow's run history in Teams / Power Automate.

## Usage
See [action.yml](action.yml) for the various `inputs` this action supports (or [below](#inputs)).

```yaml
jobs:
  #build a job
  the_job:
    runs-on: self-hosted
    steps:
      - name: Step 1
        run: # do stuff...
      - name: Send notification
        uses: indiana-university/lms-githubaction-library/notify@v1
        with:
          webhook-url: ${{ secrets.NOTIFICATION_WEBHOOK }}
          notification-message: &#x274C; [Job 1234](https:/exampleurl.com/repo/action/runs/1234) failed.
```

### Inputs

| Input | Required? | Description |
| ----- | --------- | ----------- |
| `webhook-url` | `true` | Webhook url |
| `notification-message` | `true` | Message to send |

## Building

`dist/index.js` is the ncc bundle the action runs. After changing `index.js` (or bumping a dependency), rebuild it from this folder and commit `dist/`:

```
npm install
npm run build
```

`node_modules/` is git-ignored. The action is released with the rest of the library; see the [top-level README](../README.md#release-instructions).
