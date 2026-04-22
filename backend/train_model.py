import os
import pandas as pd
from datasets import Dataset
from transformers import AutoTokenizer, AutoModelForSequenceClassification, TrainingArguments, Trainer
import evaluate
import numpy as np

OUTPUT_DIR = "custom_ai_detector"
BASE_MODEL = "roberta-base-openai-detector"

def compute_metrics(eval_pred):
    metric = evaluate.load("accuracy")
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    return metric.compute(predictions=predictions, references=labels)

def load_massive_dataset():
    """Loads the massive Hello-SimpleAI/HC3 dataset directly via JSONL (tens of thousands of rows)."""
    import urllib.request
    import json
    
    print("Downloading massive AI vs Human dataset directly (Hello-SimpleAI/HC3) -- this includes tens of thousands of rows...")
    url = "https://huggingface.co/datasets/Hello-SimpleAI/HC3/resolve/main/all.jsonl"
    file_name = "hc3_all.jsonl"
    
    if not os.path.exists(file_name):
        urllib.request.urlretrieve(url, file_name)
        
    texts = []
    labels = []
    
    print("Processing expanding thousands of rows into flattened format...")
    with open(file_name, "r", encoding="utf-8") as f:
        for line in f:
            if not line.strip(): continue
            row = json.loads(line)
            
            # Collect human answers (Real = 1)
            if 'human_answers' in row and row['human_answers']:
                for ans in row['human_answers']:
                    texts.append(ans)
                    labels.append(1)
            
            # Collect ChatGPT answers (Fake = 0)
            if 'chatgpt_answers' in row and row['chatgpt_answers']:
                for ans in row['chatgpt_answers']:
                    texts.append(ans)
                    labels.append(0)
                
    df = pd.DataFrame({"text": texts, "label": labels})
    df = df[df["text"].str.strip() != ""]
    # Limit to 40,000 rows to ensure training finishes within ~3 hours
    if len(df) > 40000:
        df = df.sample(40000, random_state=42)
    print(f"Massive dataset constructed successfully! Total rows: {len(df):,}")
    return df

def main():
    print("=== Custom Local AI Detector Training (Massive Dataset Edition) ===")
    
    # 1. Load Massive Dataset
    df = load_massive_dataset()
    dataset = Dataset.from_pandas(df)
    
    # Split into train/test (90% / 10%)
    dataset = dataset.train_test_split(test_size=0.1)

    # 2. Tokenize
    print(f"Loading Base Model ({BASE_MODEL})...")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)

    def tokenize_function(examples):
        return tokenizer(examples["text"], padding="max_length", truncation=True, max_length=512)

    print("Tokenizing dataset...")
    tokenized_datasets = dataset.map(tokenize_function, batched=True)

    # 3. Load Model
    model = AutoModelForSequenceClassification.from_pretrained(BASE_MODEL, num_labels=2)

    # 4. Setup Training Args
    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        eval_strategy="epoch",  # "evaluation_strategy" is deprecated
        learning_rate=2e-5,
        per_device_train_batch_size=8,
        per_device_eval_batch_size=8,
        num_train_epochs=1,
        weight_decay=0.01,
        # PyTorch automatically uses MPS (Apple Silicon GPU) if available during training!
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized_datasets["train"],
        eval_dataset=tokenized_datasets["test"],
        compute_metrics=compute_metrics,
    )

    # 5. Train!
    print("Starting training! This may take a while depending on your dataset size...")
    trainer.train()

    # 6. Save Model
    print(f"Training complete. Saving custom model to '{OUTPUT_DIR}'...")
    trainer.save_model(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)
    print("Done! The Veritext backend will automatically use your custom model next time you start it.")

if __name__ == "__main__":
    main()
