import express from "express";
import 'dotenv/config';
import cors from "cors";
import subjectsRouter from "./routes/subjects";

const app = express();
const port = 8000;

//Validate the front end url
const frontendUrl = process.env.FRONTEND_URL;
if (!frontendUrl) {
 throw new Error("FRONTEND_URL environment variable is required");
}


app.use(cors({
   origin: frontendUrl,//Specify the url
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
