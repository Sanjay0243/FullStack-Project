import requests
from bs4 import BeautifulSoup
import re
from newspaper import Article
from flask import Flask, request, jsonify
from flask_cors import CORS

# Initialize Flask App
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing

# API Keys
YOUTUBE_API_KEY = "AIzaSyC3YfDEQUk5ZSSs39n0KxML2eXHr4cpHUU"
SERPAPI_KEY = "78c1e08cbfa9579b3cda4e97d48a91e0d2a09219ce9ac7fd49eb76c308697ad0"

def get_related_resources(query, max_results=50):
    """
    Fetch related articles, blogs, videos, and courses based on the user input query.
    """
    resources = {
        "articles": [],
        "blogs": [],
        "videos": [],
        "courses": []
    }

    # SerpAPI Request
    params = {
        "q": query,
        "num": max_results,
        "hl": "en",
        "gl": "us",
        "api_key": SERPAPI_KEY
    }
    serpapi_url = "https://serpapi.com/search.json"
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36"
    }
    try:
        response = requests.get(serpapi_url, params=params, headers=headers)
        response.raise_for_status()
        results = response.json()

        if "organic_results" not in results:
            print("No results found in SerpAPI response.")
            return resources

        for item in results.get("organic_results", []):
            url = item.get("link", "")
            title = item.get("title", "Untitled")
            if not url:
                continue
            
            # Scrape content for articles and blogs
            content = ""
            if "youtube" not in url.lower():
                try:
                    response = requests.get(url, headers=headers, timeout=10)
                    soup = BeautifulSoup(response.content, "html.parser")
                    paragraphs = soup.find_all("p")
                    content = " ".join(p.get_text() for p in paragraphs)[:2500] or "No content scraped"
                    print(f"Scraped content for {url}: {content[:100]}...")
                except Exception as e:
                    content = f"Failed to scrape content: {str(e)}"
                    print(f"Scraping failed for {url}: {e}")

            resource_item = {"title": title, "url": url, "content": content}
            if any(keyword in url.lower() for keyword in ["youtube", "video"]):
                resources["videos"].append(resource_item)
            elif any(keyword in url.lower() for keyword in ["course", "training", "learn"]):
                resources["courses"].append(resource_item)
            elif any(keyword in title.lower() for keyword in ["blog", "post"]):
                resources["blogs"].append(resource_item)
            else:
                resources["articles"].append(resource_item)

    except Exception as e:
        print(f"Error during search: {e}")

    return resources

def fetch_youtube_videos(query, max_results):
    """
    Fetch videos from YouTube using YouTube Data API.
    """
    base_url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": max_results,
        "key": YOUTUBE_API_KEY
    }

    try:
        response = requests.get(base_url, params=params)
        response.raise_for_status()
        data = response.json()

        videos = []
        for item in data.get("items", []):
            video_title = item["snippet"]["title"]
            video_url = f"https://www.youtube.com/watch?v={item['id']['videoId']}"
            videos.append({"title": video_title, "url": video_url})

        return videos

    except Exception as e:
        print(f"Failed to fetch YouTube videos: {e}")
        return []

@app.route("/fetch-resources", methods=["POST"])
def fetch_resources():
    """
    Flask endpoint to fetch learning resources.
    """
    try:
        data = request.get_json()
        goal = data.get("goal")

        if not goal:
            return jsonify({"error": "Goal is required"}), 400

        print(f"Fetching resources for goal: {goal}")
        resources = get_related_resources(goal)
        youtube_results = fetch_youtube_videos(goal, 10)
        resources["videos"].extend(youtube_results)

        return jsonify({"message": "Resources fetched successfully", "resources": resources})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5001, debug=True)
