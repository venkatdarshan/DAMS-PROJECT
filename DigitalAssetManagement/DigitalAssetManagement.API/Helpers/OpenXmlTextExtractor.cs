using System.IO.Compression;
using System.Text;
using System.Text.RegularExpressions;
using System.Xml.Linq;

namespace DigitalAssetManagement.API.Helpers
{
    public static class OpenXmlTextExtractor
    {
        public static string ExtractText(byte[] fileBytes, string fileExtension)
        {
            try
            {
                using (var stream = new MemoryStream(fileBytes))
                using (var archive = new ZipArchive(stream, ZipArchiveMode.Read))
                {
                    string ext = fileExtension.ToLower().TrimStart('.');
                    if (ext == "docx")
                    {
                        return ExtractDocx(archive);
                    }
                    if (ext == "xlsx")
                    {
                        return ExtractXlsx(archive);
                    }
                    if (ext == "pptx")
                    {
                        return ExtractPptx(archive);
                    }
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error extracting text from OpenXML file: {ex.Message}");
            }

            return string.Empty;
        }

        private static string ExtractDocx(ZipArchive archive)
        {
            var entry = archive.GetEntry("word/document.xml");
            if (entry == null) return string.Empty;

            using (var stream = entry.Open())
            {
                var doc = XDocument.Load(stream);
                return CleanXmlText(doc.Root?.Value ?? string.Empty);
            }
        }

        private static string ExtractXlsx(ZipArchive archive)
        {
            // Shared strings are used in Excel worksheets for text cells
            var entry = archive.GetEntry("xl/sharedStrings.xml");
            if (entry == null) return string.Empty;

            using (var stream = entry.Open())
            {
                var doc = XDocument.Load(stream);
                // ShareString XML structure has <si><t>Text</t></si> elements
                var sb = new StringBuilder();
                var ns = doc.Root?.Name.Namespace;
                var tElements = ns != null 
                    ? doc.Root?.Descendants(ns + "t") 
                    : doc.Root?.Descendants("t");

                if (tElements != null)
                {
                    foreach (var elem in tElements)
                    {
                        sb.Append(elem.Value).Append(" ");
                    }
                }
                return CleanXmlText(sb.ToString());
            }
        }

        private static string ExtractPptx(ZipArchive archive)
        {
            var sb = new StringBuilder();
            
            // PPTX slides are under ppt/slides/slide1.xml, ppt/slides/slide2.xml, etc.
            foreach (var entry in archive.Entries)
            {
                if (entry.FullName.StartsWith("ppt/slides/slide", StringComparison.OrdinalIgnoreCase) && 
                    entry.FullName.EndsWith(".xml", StringComparison.OrdinalIgnoreCase))
                {
                    using (var stream = entry.Open())
                    {
                        var doc = XDocument.Load(stream);
                        sb.Append(doc.Root?.Value).Append(" ");
                    }
                }
            }

            return CleanXmlText(sb.ToString());
        }

        private static string CleanXmlText(string input)
        {
            if (string.IsNullOrEmpty(input)) return string.Empty;
            
            // Replace multiple spaces/newlines with single space
            return Regex.Replace(input, @"\s+", " ").Trim();
        }
    }
}
