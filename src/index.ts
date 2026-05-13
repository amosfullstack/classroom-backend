import express from "express";
import cors from "cors";
import subjectsRouter from "./routes/subjects";

const app = express();
const port = 8000;

app.use(cors({
   origin: process.env.FRONTEND_URL, //Specify the url
   methods: ['GET','POST','DELETE','PUT'], //Specify allowed http methods
   credentials:true //Allows for cookies
 }));

app.use(express.json());

//Create the new route
//Pass in the subject router that we just created
app.use('/api/subjects', subjectsRouter);

app.get("/", (req, res) => {
  res.json({ message: "Hello from the Classroom backend!" });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
