# Studio card updates

Open **Developer** at the bottom of the [studio card](https://visvaguru21.github.io/). Under **Studio update prompts**, copy **Review my next update** or another prompt and paste it into a ChatGPT or Codex chat with the **eleven-layers-update** skill. Replace any text in brackets with your own details.

The update uses an ordinary signed-in Instagram browser session. You can sign in directly on Instagram using your separate test account to view the studio’s public posts. The chat also needs authorized write access to the studio’s GitHub repository to publish a verified update.

Post on Instagram as usual. A clear product name on the first caption line makes a good gallery title. Add **#skipsite** before importing if you want to leave a post out. The update checks the post caption and date, saves the cover to the site, and shows the newest imported items first. Selecting a card opens the original post. A post already in the gallery is skipped on later runs.

The numbered review shows each proposed title, cover, and source post. Say **“Skip the second one,” “Use the third photo for the kumkum box,”** or **“Publish all.”** Publish all applies to the included items from the current review. To publish verified new posts without reviewing them first, say **“Update my studio card.”**

The review history is stored locally in the checkout. It keeps posts marked with **#skipsite** or skipped by you out of future updates. Ask to review a skipped post again if you change your mind. Posts whose details could not be verified stay pending. After publishing, the skill checks the live card, selected cover, and Instagram link. You can also follow the deployment under **Recent updates** in the dashboard.

## WhatsApp Business catalog

In **Studio update prompts**, copy **Review my WhatsApp catalog** to compare the gallery against your existing catalog in a linked WhatsApp Business browser. The review shows proposed additions and possible matches. You can also publish an included Instagram review to **WhatsApp only** or **both** destinations. Titles, selected covers and skips carry across. WhatsApp listing status is checked separately from the website deployment.

## Optional visitor insights

Create or use a [GoatCounter site](https://www.goatcounter.com/) for the studio and keep its report private. Add its site code (the part before .goatcounter.com) as **GOATCOUNTER_CODE** in [GitHub Actions repository variables](https://github.com/visvaguru21/visvaguru21.github.io/settings/variables/actions). Run the **Studio card** workflow from GitHub Actions.

After publishing, **Open private report** leads to page visits and the four homepage contact events, named **contact-whatsapp**, **contact-instagram**, **contact-email** and **contact-phone**. Counting begins when analytics is connected. Removing the variable and publishing again switches collection off. [Provider event documentation](https://www.goatcounter.com/help/events)
