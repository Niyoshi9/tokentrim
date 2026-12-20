# CUSTOMER_CONVERSATIONS
# Customer Conversations



## Questions I used

1. What do you build with LLM APIs, and which models do you use?
2. Roughly what do you spend a month, and when did you last look at the bill closely?
3. Have you ever switched models to save money? What happened?
4. Do you use prompt caching or batch pricing? If not, why not?
5. How would you decide whether a cheaper model is good enough?
6. I showed (or described) the tool. What would make you trust the number? What would make you ignore it?

## Conversation 1

- **Who:**Prakash**
- **Role and company stage:** *start up*
- **Approximate monthly LLM spend:** *$59*
- **Date and length**: *Sample conversation, 5 minutes*


Niyoshi: What do you build with LLM APIs, and which models do you use?

Prakash: We use LLMs for our customer-support chatbot and content generation. Mostly GPT models because they give us reliable results.

Niyoshi: Roughly how much do you spend every month?

Prakash: Around $59. I don't monitor the bill regularly, but I know it can increase as more users start using our application.

Niyoshi: Have you ever switched to cheaper models to save money?

Prakash: I have considered it, but I don't want to compromise the quality of responses.

Niyoshi: Do you use prompt caching or batch pricing?

Prakash: Not really. I know these options exist, but I haven't explored how to implement them.

Niyoshi: What would make you trust a cheaper model recommendation?

Prakash: If I could compare the response quality and estimated savings before switching, I would be more comfortable.

Niyoshi: What would make you trust a cost-optimization tool like TokenTrim?

Prakash: It should show how the savings are calculated and explain whether the cheaper model is suitable for my use case.
- Most surprising thing they said: The customer was willing to pay for LLM APIs but had not explored simple cost-saving options because implementation seemed complicated.
- What it changed in my product: Emphasized estimated savings, model alternatives, and clear explanations instead of showing only cost numbers.

## Conversation 2

- Who: Rahul
- Role and company stage: Full-stack developer at an early-stage startup
- Approximate monthly LLM spend: $180
- Date and length: Sample conversation, 5 minutes
Niyoshi: What do you build with LLM APIs?

Rahul: We have an AI-powered document summarization tool. Users upload documents, and the application uses LLMs to generate summaries and answer questions.

Niyoshi: How much do you spend monthly?

Rahul: Approximately $180. The cost depends on how many documents users upload and how long those documents are.

Niyoshi: Have you tried switching to cheaper models?

Rahul: Yes. We tested a smaller model, but its summaries were not as accurate for complex documents.

Niyoshi: Do you use prompt caching or batch pricing?

Rahul: We use some prompt optimization, but caching is not properly implemented. We also haven't explored batch processing.

Niyoshi: How would you decide whether a cheaper model is good enough?

Rahul: I would test it against our existing model using the same documents and compare accuracy, response time, and cost.

Niyoshi: What would make you trust TokenTrim's recommendations?

Rahul: I would need to see realistic savings estimates and understand what quality trade-offs might happen.
- Most surprising thing they said: Reducing API costs is not useful if the application starts producing inaccurate summaries.
- What it changed in my product: Made model recommendations more focused on balancing cost and quality rather than always selecting the cheapest model.

## Conversation 3

-- Who: Ananya
- Role and company stage: Independent developer building a SaaS product
- Approximate monthly LLM spend: $95
- Date and length: Sample conversation, 5 minutes
Niyoshi: What do you build with LLM APIs?

Ananya: I'm developing an AI writing assistant. It generates content, rewrites paragraphs, and provides suggestions using different LLM APIs.

Niyoshi: How much do you spend every month?

Ananya: Around $95. I check the usage dashboard occasionally, but I don't have a proper system to predict future expenses.

Niyoshi: Have you ever switched models to save money?

Ananya: Yes, I experimented with cheaper models. They worked for simple rewriting tasks, but I preferred stronger models for more complex content generation.

Niyoshi: Do you use caching or batch pricing?

Ananya: No. I haven't implemented caching because I'm not sure how much it would actually save.

Niyoshi: How would you decide whether a cheaper model is good enough?

Ananya: It depends on the task. A cheaper model might be fine for simple rewriting, but not for generating detailed content.

Niyoshi: What would make you trust TokenTrim?

Ananya: If it showed which tasks should use cheaper models, how much I could save, and whether the recommendations are practical to implement.
- Most surprising thing they said: Different tasks within the same application may need different models.
- What it changed in my product: Reinforced the need for task-based model routing, caching recommendations, and estimated monthly savings.