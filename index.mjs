import express from "express";
import fetch from "node-fetch";
import { countries } from "country-data";

const app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));

// Helper: fetch REST Countries API
async function getApiData(code) {
  const url = `https://restcountries.com/v3.1/alpha/${code}`;
  const response = await fetch(url);
  const data = await response.json();
  return data[0];
}

// Wikipedia Summary
async function getWikipediaSummary(countryName) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(countryName)}`;
    const res = await fetch(url);
    const data = await res.json();
    return { description: data.extract || "No description available." };
  } catch {
    return { description: "No description available." };
  }
}

// Home page
app.get("/", async (req, res) => {
  const all = countries.all.filter(c => c.status === "assigned");
  const random = all[Math.floor(Math.random() * all.length)];

  const apiData = await getApiData(random.alpha2);
  const wiki = await getWikipediaSummary(apiData.name.common);

  res.render("index", {
    randomCountry: random,
    apiData,
    wiki
  });
});


async function renderCountryPage(code, pageName, res) {
  const pkgData = countries[code];
  const apiData = await getApiData(code);
  const wiki = await getWikipediaSummary(apiData.name.common);

  res.render(pageName, { pkgData, apiData, wiki });
}

// Country routes
app.get("/japan", (req, res) => renderCountryPage("JP", "japan", res));
app.get("/usa", (req, res) => renderCountryPage("US", "usa", res));
app.get("/mexico", (req, res) => renderCountryPage("MX", "mexico", res));
app.get("/france", (req, res) => renderCountryPage("FR", "france", res));
app.get("/brazil", (req, res) => renderCountryPage("BR", "brazil", res));

app.get("/about", (req, res) => res.render("about"));

app.listen(3000, () => console.log("server started"));
