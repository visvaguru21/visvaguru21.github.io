# Studio card updates

Open **Developer** at the bottom of the [studio card](https://visvaguru21.github.io/). Click **Copy update request** and paste it into the ChatGPT or Codex chat that can use the **eleven-layers-update** skill.

The update uses an ordinary signed-in Instagram browser session. You can sign in directly on Instagram using your separate test account to view the studio’s public posts. The chat also needs authorized write access to the studio’s GitHub repository to publish a verified update.

Post on Instagram as usual. A clear product name on the first caption line makes a good gallery title. Add **#skipsite** before importing if you want to leave a post out. The update checks the post caption and date, saves the cover to the site, and shows the newest imported items first. Selecting a card opens the original post. A post already in the gallery is skipped on later runs.

To test the workflow without publishing, add **preview only** to your request. To see when an update reached the site, check **Recent updates** in the developer dashboard. Later caption edits and removals can be requested separately.

## Optional visitor insights

Create or use a [GoatCounter site](https://www.goatcounter.com/) for the studio and keep its report private. Add its site code (the part before .goatcounter.com) as **GOATCOUNTER_CODE** in [GitHub Actions repository variables](https://github.com/visvaguru21/visvaguru21.github.io/settings/variables/actions). Run the **Studio card** workflow from GitHub Actions.

After publishing, **Open private report** leads to page visits and the four homepage contact events, named **contact-whatsapp**, **contact-instagram**, **contact-email** and **contact-phone**. Counting begins when analytics is connected. Removing the variable and publishing again switches collection off. [Provider event documentation](https://www.goatcounter.com/help/events)
