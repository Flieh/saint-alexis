import json, os, sys, urllib.request, datetime

key = os.environ.get("GOOGLE_MAPS_API_KEY", "")
if not key:
    print("GOOGLE_MAPS_API_KEY not set, skipping")
    sys.exit(0)

path = "data/horaires.json"
data = json.load(open(path, encoding="utf-8"))


def call(url, headers, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body else None, headers=headers)
    with urllib.request.urlopen(req) as r:
        return json.load(r)


pid = data.get("place_id", "")
if not pid:
    res = call("https://places.googleapis.com/v1/places:searchText",
               {"Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.id"},
               {"textQuery": "Restaurant Saint Alexis Kaysersberg", "languageCode": "fr"})
    pid = res["places"][0]["id"]

place = call("https://places.googleapis.com/v1/places/%s?languageCode=fr" % pid,
             {"X-Goog-Api-Key": key, "X-Goog-FieldMask": "regularOpeningHours.weekdayDescriptions"})
hours = place.get("regularOpeningHours", {}).get("weekdayDescriptions", [])
if not hours:
    print("No opening hours returned, keeping existing data")
    sys.exit(0)

if hours != data.get("hours") or pid != data.get("place_id"):
    data = {"place_id": pid, "updated": datetime.date.today().isoformat(), "hours": hours}
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("Hours updated")
else:
    print("Hours unchanged")
