import { ReadMore } from "@/components/ui/read-more";
import { withImageWidths } from "@/lib/site-content";

/**
 * Article under a listing (/phu-kien, its categories, /dich-vu): as wide as the list and
 * collapsed while long. The page wrapper needs the "category-page" class for its styles.
 */
export function PageArticle({ html }: { html: string }) {
  if (!html) return null;
  return (
    <section className="section category-article" id="gioi-thieu">
      <div className="container">
        <div className="article-body">
          <ReadMore
            html={withImageWidths(html)}
            className="rich-content"
            anchorId="gioi-thieu"
          />
        </div>
      </div>
    </section>
  );
}
