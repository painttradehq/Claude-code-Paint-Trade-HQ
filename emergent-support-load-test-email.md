**To:** support@emergent.sh
**From:** software@joshsano.com.au (the Gmail connector's account)
**Subject:** Load testing my published app: allowed? (job b55b8df9-f0c5-41c7-80d1-f174b2874432)

Hi Emergent team,

I have an app published on Emergent at https://painttradehq.co (job ID b55b8df9-f0c5-41c7-80d1-f174b2874432; preview pthq-replica.preview.emergentagent.com).

Before more customers join, I'd like to run a small, controlled load test on the published app with k6. It would use a separate test account, start at 25 people at once and go up to 100 at most, run a few minutes per step from my Emergent workspace, and stop straight away if errors or slow responses climb.

Before I do, could you tell me:

1. Is load testing a published app allowed? Is there anything I should do first, such as tell you the time or keep under a request limit?
2. Today we ran k6 against the preview link. Most requests from the one address got HTTP 429 from the hosting layer in front of the app (Cloudflare), not from the app itself. Does the published app have the same per-address limit? If so, what is the limit, and can it be raised or allowlisted for a short test from one address?
3. Could a load test cost anything extra on my plan, or get the app throttled or suspended?
4. What does the published app run on (CPU, memory, number of server processes), so I can read the results correctly?

Thanks,
Josh Sano
Paint Trade HQ
