const express = require("express");
const app = express();
const PORT = 3000;

// app.use(express.json());

app.get("/", (req, res) =>{
    res.send("Hello from Node.js backend!");
});

// app.post("/echo", (req, res) =>{
//     res.json({youSent: req.body});
// });

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});