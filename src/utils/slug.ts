import slugify from "slugify";

type SlugLocale = "pt" | "pt-BR";

export function generateSlug(text: string, locale: SlugLocale): string {
    return slugify(text, {
        lower: true,
        strict: true,
        locale,
    });
}
