#!/usr/bin/env python3
"""
HTML File Splitter

This script parses an HTML file and extracts CSS, JavaScript, and HTML content
into separate files while maintaining the structure and references.
"""

import os
import re
import argparse
from pathlib import Path
from bs4 import BeautifulSoup


class HTMLSplitter:
    def __init__(self, input_file, output_dir=None):
        self.input_file = Path(input_file)
        self.output_dir = Path(output_dir) if output_dir else self.input_file.parent
        self.base_name = self.input_file.stem
        
    def split_html(self):
        """Main method to split HTML file into separate CSS, JS, and HTML files."""
        try:
            with open(self.input_file, 'r', encoding='utf-8') as f:
                content = f.read()
            
            soup = BeautifulSoup(content, 'html.parser')
            
            # Extract and save CSS
            css_content = self._extract_css(soup)
            css_file = self._save_css(css_content)
            
            # Extract and save JavaScript
            js_content = self._extract_javascript(soup)
            js_file = self._save_javascript(js_content)
            
            # Save modified HTML
            html_file = self._save_html(soup, css_file, js_file)
            
            return {
                'html': html_file,
                'css': css_file,
                'js': js_file
            }
            
        except Exception as e:
            print(f"Error processing file: {e}")
            return None
    
    def _extract_css(self, soup):
        """Extract CSS from style tags and inline styles."""
        css_content = []
        
        # Extract from <style> tags
        for style_tag in soup.find_all('style'):
            if style_tag.string:
                css_content.append(style_tag.string.strip())
            style_tag.decompose()  # Remove the tag
        
        return '\n\n'.join(css_content)
    
    def _extract_javascript(self, soup):
        """Extract JavaScript from script tags."""
        js_content = []
        
        # Extract from <script> tags (only inline scripts, not external)
        for script_tag in soup.find_all('script'):
            # Skip external scripts
            if script_tag.get('src'):
                continue
                
            if script_tag.string:
                js_content.append(script_tag.string.strip())
            script_tag.decompose()  # Remove the tag
        
        return '\n\n'.join(js_content)
    
    def _save_css(self, css_content):
        """Save CSS content to file."""
        if not css_content.strip():
            return None
            
        css_file = self.output_dir / f"{self.base_name}.css"
        with open(css_file, 'w', encoding='utf-8') as f:
            f.write(css_content)
        
        print(f"CSS saved to: {css_file}")
        return css_file.name
    
    def _save_javascript(self, js_content):
        """Save JavaScript content to file."""
        if not js_content.strip():
            return None
            
        js_file = self.output_dir / f"{self.base_name}.js"
        with open(js_file, 'w', encoding='utf-8') as f:
            f.write(js_content)
        
        print(f"JavaScript saved to: {js_file}")
        return js_file.name
    
    def _save_html(self, soup, css_file, js_file):
        """Save modified HTML with external references."""
        # Add CSS link if CSS was extracted
        if css_file:
            head = soup.find('head')
            if not head:
                head = soup.new_tag('head')
                if soup.html:
                    soup.html.insert(0, head)
                else:
                    soup.insert(0, head)
            
            css_link = soup.new_tag('link', rel='stylesheet', href=css_file)
            head.append(css_link)
        
        # Add JavaScript script tag if JS was extracted
        if js_file:
            body = soup.find('body')
            if not body:
                body = soup.new_tag('body')
                if soup.html:
                    soup.html.append(body)
                else:
                    soup.append(body)
            
            js_script = soup.new_tag('script', src=js_file)
            body.append(js_script)
        
        # Save HTML file
        html_file = self.output_dir / f"{self.base_name}_split.html"
        with open(html_file, 'w', encoding='utf-8') as f:
            f.write(str(soup.prettify()))
        
        print(f"HTML saved to: {html_file}")
        return html_file.name


def main():
    parser = argparse.ArgumentParser(description='Split HTML file into separate CSS, JS, and HTML files')
    parser.add_argument('input_file', help='Input HTML file path')
    parser.add_argument('-o', '--output', help='Output directory (default: same as input file)')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.input_file):
        print(f"Error: Input file '{args.input_file}' not found")
        return
    
    splitter = HTMLSplitter(args.input_file, args.output)
    result = splitter.split_html()
    
    if result:
        print("\nSplit completed successfully!")
        print(f"Files created:")
        for file_type, filename in result.items():
            if filename:
                print(f"  {file_type.upper()}: {filename}")
    else:
        print("Split failed!")


if __name__ == "__main__":
    main()