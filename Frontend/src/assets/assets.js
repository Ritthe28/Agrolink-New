import grain from "./grain.png";
import nuts from "./nuts.png";
import coffee from "./coffee.png";
import carbon from "./Carbonfootprint.png";
import oil from "./oils.png";
import rice from "./rice.png";
import corn from "./corn.png";
import barley from "./barkley.png";
import almond from "./almond.png";
import walnut from "./wallnut.png";
import pista from "./pista.png";
import hazelnut from "./hazelnut.png";
import pineNut from "./pinenut.png";
import cashew from "./cashew.png";
import refined from "./refined.png";

export const marketProducts = [
  {
    name: "Grains",
    image: grain,
    items: [
      { name: "Rice", image: rice },
      { name: "Barley", image: barley },
      { name: "Grain", image: grain },
      { name: "Corn", image: corn }
    ]
  },
  {
    name: "Nuts",
    image: nuts,
    items: [
      { name: "Pine nut", image: pineNut },
      { name: "Hazelnut", image: hazelnut },
      { name: "Cashew", image: cashew },
      { name: "Almond", image: almond },
      { name: "Pistachio", image: pista },
      { name: "Walnut", image: walnut }
    ]
  },
  {
    name: "Coffee",
    image: coffee,
    items: [{ name: "Coffee", image: coffee }]
  },
  {
    name: "Carbon Credits",
    image: carbon,
    items: []
  },
  {
    name: "Olive oil and other oil",
    image: oil,
    items: [
      { name: "Regular oil", image: oil },
      { name: "Refined oil", image: refined }
    ]
  }
];
