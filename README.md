# SunSide

**Which window gets less sun?** Pick a bus or a Vande Bharat train, set your location and travel direction, then check the light before you choose a seat.

[Open SunSide](https://sunside.pratappaul450.workers.dev/) · [Report a problem](https://github.com/pratapzz/SunSide/issues)

![SunSide showing sunlight and a suggested seat for a sample bus journey](images/preview.jpg)

## Try a trip

1. Enter your starting city, destination, local departure time and duration. The estimate samples a direct path, so bends in the road or railway can change the result. Close the trip window to explore the Kolkata example. Choose **Bus** or **Train** and switch between English, Hindi and Bengali in Settings.
2. Tap **Use my precise location** for your current position and time, or scroll down to choose a city and departure time.
3. Tap the compass to set your direction. To follow turns with **Use compass**, hold your phone flat with its top edge pointing forward.
4. Follow the gold arrow for sunlight and the green arrow for the suggested side. **Either side** means there is no clear advantage. **Both lit** means the model finds direct light on both sides.

## Look inside

| Bus at sunset | Vande Bharat coach | Train exterior |
| :---: | :---: | :---: |
| ![Low sunlight through a bus cabin with passengers](images/bus.jpg) | ![Blue seats and overhead racks in the train cabin](images/cabin.jpg) | ![The train and its connected coaches](images/train.jpg) |

Drag the sun between **Sunrise** and **Sunset** to preview a different time without rotating the vehicle. Swipe across the scene to look around. The same time control stays available in **Front** and **Look back**. Left and right refer to facing forward. In the rear view, the arrows change sides to follow the camera.

## How it works

[SunCalc](https://github.com/mourner/suncalc) estimates solar altitude and azimuth for the selected position and time. SunSide compares that direction with the vehicle’s heading and estimates how much light can reach sample seats through the side windows. [Three.js](https://threejs.org/) renders the vehicles, passengers, terrain and shadows.

These are illustrative cabins. Clouds, buildings, tinted glass, curtains, real seat layouts and turns can change the result. A phone compass can be unreliable around metal. Set the direction manually when needed.

## Privacy and requirements

The location and heading calculations run in your browser. GPS coordinates stay local. As you type, the app shows local suggestions immediately. After three characters and a short pause, the typed name is sent to [Open-Meteo](https://open-meteo.com/) for a GeoNames lookup. There is no analytics script. Cloudflare serves the static files. No account or API key is required.

Use a current browser with WebGL 2 for the 3D scene. Phone location and compass features require permission and compatible hardware. Manual controls are available.

## Run locally

Clone the repository, start a static server and open [localhost:8000](http://localhost:8000).

```sh
git clone https://github.com/pratapzz/SunSide.git
cd SunSide
python3 -m http.server 8000 --bind 127.0.0.1
```

There is no build step. Production uses Cloudflare Workers Static Assets. Run `sh publish.sh` with Wrangler installed and signed into the SunSide account to deploy. The app bundles its JavaScript dependencies locally. See [third-party notices](licenses.txt) for Three.js, SunCalc and Lucide.

Developed and maintained by [Pratap Paul](https://pratap-paul.pratappaul450.workers.dev/).
