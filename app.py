import os
import urllib.request
import xml.etree.ElementTree as ET
import re
from flask import Flask, jsonify, render_template

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def clean_html_tags(html_text):
    # Remove HTML tags to get plain text
    clean = re.sub(r'<[^>]+>', ' ', html_text)
    # Normalize whitespaces
    return ' '.join(clean.split())

def parse_release_notes():
    try:
        # Fetch the feed XML
        req = urllib.request.Request(
            FEED_URL, 
            headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'}
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
            
        root = ET.fromstring(xml_data)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        entries = root.findall('.//atom:entry', ns)
        
        parsed_items = []
        
        for entry in entries:
            # Extract basic entry information
            title_el = entry.find('atom:title', ns)
            date_str = title_el.text if title_el is not None else "Unknown Date"
            
            updated_el = entry.find('atom:updated', ns)
            updated_str = updated_el.text if updated_el is not None else ""
            
            # Extract link
            link_el = entry.find('atom:link', ns)
            link_url = ""
            if link_el is not None:
                link_url = link_el.attrib.get('href', '')
                
            entry_id_el = entry.find('atom:id', ns)
            entry_id = entry_id_el.text if entry_id_el is not None else date_str
            
            # Extract and parse content
            content_el = entry.find('atom:content', ns)
            content_html = content_el.text if content_el is not None else ""
            
            # Split by <h3> headers
            # E.g. "<h3>Feature</h3><p>...</p><h3>Changed</h3><p>...</p>"
            parts = re.split(r'(<h3>.*?</h3>)', content_html)
            
            current_type = "General"
            sub_index = 0
            
            # Temporary store for this entry's parsed items
            entry_items = []
            
            for part in parts:
                part = part.strip()
                if not part:
                    continue
                
                # Check if this part is a header
                if part.startswith("<h3>") and part.endswith("</h3>"):
                    current_type = part.replace("<h3>", "").replace("</h3>", "").strip()
                else:
                    # This part is the HTML content following the current header
                    clean_text = clean_html_tags(part)
                    item_id = f"{entry_id}_{sub_index}"
                    
                    # Create specific link if there is a hash for the section
                    # The entry id might contain something like #June_15_2026, or we can use the date_str to construct one
                    item_link = link_url
                    
                    entry_items.append({
                        "id": item_id,
                        "date": date_str,
                        "updated": updated_str,
                        "type": current_type,
                        "content_html": part,
                        "content_text": clean_text,
                        "link": item_link
                    })
                    sub_index += 1
            
            # If no items were parsed (no h3 tags found), put the entire content as General
            if not entry_items and content_html:
                entry_items.append({
                    "id": f"{entry_id}_0",
                    "date": date_str,
                    "updated": updated_str,
                    "type": "General",
                    "content_html": content_html,
                    "content_text": clean_html_tags(content_html),
                    "link": link_url
                })
                
            parsed_items.extend(entry_items)
            
        return parsed_items, None
    except Exception as e:
        return [], str(e)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    items, error = parse_release_notes()
    if error:
        return jsonify({"success": False, "error": error}), 500
    return jsonify({"success": True, "releases": items})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)
