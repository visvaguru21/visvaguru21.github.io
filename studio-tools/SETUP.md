# Studio card updates

Open **Developer** at the bottom of the [studio card](https://visvaguru21.github.io/) or bookmark the [developer dashboard](https://visvaguru21.github.io/developer/).

## Connect the studio once

1. In [Meta for Developers](https://developers.facebook.com/apps/), open your app or create one for the studio. Set up the Instagram API **with Instagram Login**. Use the professional (Business or Creator) account **@eleven.layers.3d**. If Meta asks for a tester invitation, accept it while signed in as the studio.
2. Authorize basic media reading with **instagram_business_basic** and generate a long-lived Instagram user access token through the Instagram API setup. Keep the expiry date so you can renew the connection. [Meta media access requirements](https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/)
3. Save the value under **INSTAGRAM_ACCESS_TOKEN** in [GitHub Actions repository secrets](https://github.com/visvaguru21/visvaguru21.github.io/settings/secrets/actions/new). Use this private settings form for token replacements as well.

## Publish an update

Post on Instagram as usual. Use a short product name on the first caption line, for example **Lotus kumkum box**, since that line becomes the gallery title. Add **#skipsite** before the first import to leave a post off the card.

Open **Developer → Update now**. For direct updates, the developer enters a short-lived fine-grained GitHub token once per tab. Restrict it to the **visvaguru21.github.io** repository and give it **Actions — Read and write**. The dashboard sends it directly to GitHub and clears it when the page is left or **Disconnect GitHub** is clicked. Alternatively, use **Run on GitHub → Run workflow** with your existing GitHub sign-in. Use the **main** branch and leave **Check Instagram for new studio posts** selected.

The job reads each feed page, checks the studio username, skips the 40 previously reviewed posts and any already imported, and saves new cover images into the site. An album uses its first item's cover and a reel uses its thumbnail. Visitors see the newest imported creations first and can tap through to the original post. The gallery and archive are published together to the primary NFC site. Import runs are on demand. Later caption edits, archived posts and deletions require a separate editorial change to existing cards.

The dashboard shows the gallery currently served to customers. **Recent updates** links to the job, where the summary reports newly prepared posts or an up-to-date gallery. A successful deployment publishes the changes. If the credential expires, replace it and retry. A failed scan or download keeps the last published gallery available. Historical copies of the site are independent.

## Optional visitor insights

Create or use a [GoatCounter site](https://www.goatcounter.com/) for the studio and keep its report private. Add its site code (the part before .goatcounter.com) as **GOATCOUNTER_CODE** in [GitHub Actions repository variables](https://github.com/visvaguru21/visvaguru21.github.io/settings/variables/actions). Run the studio workflow once. For a settings-only publication, clear **Check Instagram for new studio posts**.

After publishing, **Open private report** leads to page visits and the four homepage contact events, named **contact-whatsapp**, **contact-instagram**, **contact-email** and **contact-phone**. A contact tap records interest even if the visitor closes the chat. Counting begins when analytics is connected. Removing the variable and publishing again switches collection off. [Provider event documentation](https://www.goatcounter.com/help/events)
