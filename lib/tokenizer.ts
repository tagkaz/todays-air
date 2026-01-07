import kuromoji from 'kuromoji';
import path from 'path';

const DIC_PATH = path.join(process.cwd(), 'public/dict');

let tokenizer: kuromoji.Tokenizer<kuromoji.IpadicFeatures> | null = null;

export const getTokenizer = (): Promise<kuromoji.Tokenizer<kuromoji.IpadicFeatures>> => {
    return new Promise((resolve, reject) => {
        if (tokenizer) {
            resolve(tokenizer);
            return;
        }

        kuromoji.builder({ dicPath: DIC_PATH }).build((err, _tokenizer) => {
            if (err) {
                reject(err);
            } else {
                tokenizer = _tokenizer;
                resolve(_tokenizer);
            }
        });
    });
};

export const extractKeywords = async (text: string): Promise<string[]> => {
    const t = await getTokenizer();
    const result = t.tokenize(text);

    // Filter for Nouns (名詞) and exclude generic ones
    return result
        .filter(token => {
            if (token.pos !== '名詞') return false;
            // Exclude "非自立" (dependent nouns like 'こと', 'もの'), "代名詞" (pronouns), "数" (numbers)
            if (token.pos_detail_1 === '非自立' || token.pos_detail_1 === '代名詞' || token.pos_detail_1 === '数') return false;
            // Exclude common stop words or single characters (often noise)
            if (token.surface_form.length < 2) return false; // Simple filter for single chars
            // Check for specific stop words if needed
            if (['さん', 'これ', 'それ', 'あれ', 'よう', 'ため', 'まま', 'とき'].includes(token.surface_form)) return false;
            return true;
        })
        .map(token => token.surface_form);
};
