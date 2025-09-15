const express = require("express");
const cors = require("cors")
const app = express();
app.use(cors())
const PORT = 3000;


app.use(express.json());

app.get("/hello", (req, res) =>{
    res.json({ message: "Hello from Node.js backend!" });
});

app.post("/echo", (req, res) =>{
    res.json({youSent: req.body});
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
});