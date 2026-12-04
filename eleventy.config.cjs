module.exports = function (config) {
    config.addPassthroughCopy({ "src/assets": "assets", "src/styles.css": "styles.css", "src/scripts": "scripts" });
    return { dir: { input: "src", output: "_site", includes: "_includes" }, htmlTemplateEngine: "njk" };
};
