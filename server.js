const express = require('express');

const axios =  require('axios');

const cors =  require('cors');  // Import CORS

const app =   express();

const port =  3001; // Choose a port different from your SAPUI5 app

const sUrl =  "https://tco-hr-chat-apikey.westeurope.inference.ml.azure.com/score";

const sToken = "Losf34qwXcLElALZnhozLXhYCfEMHxZb";


// Use CORS middleware to allow requests from any origin

app.use(cors());  // Enable CORS for all routes

app.use(express.json());

// Proxy route

app.post('/proxy',  async (req,res)=> {
        try {
               const response = await axios.post(sUrl,req.body, {
                        headers: {
                            "Content-Type":"application/json",
                            "Authorization":"Bearer " + sToken
                        },
                    });
            res.json(response.data);
        } catch (error) {
            res.status(error.response.status).send(error.response.data);
        }

    });



app.listen(port, ()=> {
    console.log(`Proxy server running at http://localhost:${port}`);
});



