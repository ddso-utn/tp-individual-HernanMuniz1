const app = require("./app");
require("./seed/seedData").run();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`AI Do It backend listening on http://localhost:${PORT}`);
});
