import { getInput, setFailed } from '@actions/core'
import { HttpClient } from '@actions/http-client'

// Adaptive Cards don't render HTML entities (the old Teams connectors did),
// so turn numeric entities like &#x274C; or &#10060; into the real characters
// to keep existing callers' messages working.
export function decodeNumericEntities(text) {
    return text.replace(/&#(x[0-9a-f]+|\d+);/gi, (match, code) => {
        const point = code[0].toLowerCase() === 'x'
            ? parseInt(code.slice(1), 16)
            : parseInt(code, 10)
        try {
            return String.fromCodePoint(point)
        } catch {
            return match
        }
    })
}

// Body expected by the Teams Workflows "Post to a channel when a webhook
// request is received" template: a message wrapping an Adaptive Card.
export function buildPayload(message) {
    return {
        type: 'message',
        attachments: [
            {
                contentType: 'application/vnd.microsoft.card.adaptive',
                contentUrl: null,
                content: {
                    $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
                    type: 'AdaptiveCard',
                    version: '1.4',
                    body: [
                        {
                            type: 'TextBlock',
                            text: decodeNumericEntities(message),
                            wrap: true
                        }
                    ]
                }
            }
        ]
    }
}

async function run() {
    try {
        const webhookUrl = getInput('webhook-url', { required: true })
        const message = getInput('notification-message', { required: true })

        const http = new HttpClient('lms-githubaction-notify')
        const res = await http.postJson(webhookUrl, buildPayload(message))

        // Teams Workflows reply 202 once the request is queued; a 2xx here does
        // not guarantee the flow posted successfully (check the flow's run history).
        console.log(`POST returned a ${res.statusCode}`)
    } catch (error) {
        // postJson rejects on non-2xx responses; error.statusCode is set in that case
        const status = error.statusCode ? ` (HTTP ${error.statusCode})` : ''
        setFailed(`Failed to send notification${status}: ${error.message}`)
    }
}

run()
