/**
 * Database Seed Script
 * 
 * Clears existing database collections and populates:
 * - Admin User (admin@example.com / admin123)
 * - Student User (student@example.com / student123)
 * - 3 Subjects (Embedded Systems, Digital Signal Processing, VLSI Design)
 * - 3 Topics per Subject
 * - Study materials (Notes, Quizzes, Q&As, Books, Videos) per Subject, matching required limits:
 *   - 2 Notes
 *   - 5 Important Questions
 *   - 2 Long Answers
 *   - 2 Short Answers
 *   - 2 Previous Papers
 *   - 2 Book References
 *   - 3 YouTube Resources
 *   - 10 MCQs
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');
const MCQ = require('../models/MCQ');

// Load environment variables
dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Subject.deleteMany({});
    await Topic.deleteMany({});
    await Resource.deleteMany({});
    await MCQ.deleteMany({});
    console.log('🧹 Cleaned existing database collection state.');

    // ---------------------
    // Seed Users
    // ---------------------

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin'
    });

    const student = await User.create({
      name: 'John Doe ECE',
      email: 'student@example.com',
      rollNumber: '22ECE001',
      password: 'student123',
      role: 'student'
    });

    console.log('👥 Created Users:');
    console.log(`   - Student: ${student.email} (pwd: student123)`);
    console.log(`   - Admin:   ${admin.email} (pwd: admin123)`);

    // ---------------------
    // Seed Subjects & Topics
    // ---------------------

    const subjectsData = [
      {
        name: 'Embedded Systems',
        code: 'EC8701',
        description: 'Microcontrollers, real-time operating systems, ARM architectures, and peripheral interfacing.',
        icon: 'bi-cpu',
        topics: [
          { name: 'ARM Cortex-M3', description: 'Architecture, register organization, operational modes, and instruction set.' },
          { name: 'Interrupts', description: 'Interrupt controller, nested vectoring, prioritization, and handling routines.' },
          { name: 'Timers and SysTick', description: 'Hardware timers, PWM generation, watchdog settings, and SysTick calendar.' }
        ]
      },
      {
        name: 'Digital Signal Processing',
        code: 'EC8501',
        description: 'Time-domain analysis, Z-transforms, Discrete Fourier Transform (DFT), and filter designs.',
        icon: 'bi-graph-up-arrow',
        topics: [
          { name: 'Discrete Fourier Transform', description: 'DFT properties, Fast Fourier Transform (FFT) Decimation-in-Time/Frequency.' },
          { name: 'IIR Filter Design', description: 'Butterworth and Chebyshev approximation, bilinear transformation methods.' },
          { name: 'FIR Filter Design', description: 'Windowing techniques (Hamming, Hanning), frequency sampling methods.' }
        ]
      },
      {
        name: 'VLSI Design',
        code: 'EC8095',
        description: 'CMOS technology, layout design rules, combinational logic design, and sequential architectures.',
        icon: 'bi-grid-3x3',
        topics: [
          { name: 'CMOS Inverter', description: 'Static and dynamic characteristics, noise margins, and power dissipation.' },
          { name: 'Combinational MOS Logic', description: 'Pass transistor logic, transmission gates, dynamic logic circuits.' },
          { name: 'FPGA Architecture', description: 'Configurable logic blocks, routing matrices, lookup tables, and design flow.' }
        ]
      }
    ];

    for (const sub of subjectsData) {
      // 1. Create Subject
      const dbSubject = await Subject.create({
        name: sub.name,
        code: sub.code,
        description: sub.description,
        icon: sub.icon
      });

      console.log(`📚 Seeded Subject: ${dbSubject.name} (${dbSubject.code})`);

      // 2. Create Topics for this Subject
      const dbTopics = [];
      for (const top of sub.topics) {
        const dbTopic = await Topic.create({
          name: top.name,
          subject: dbSubject._id,
          description: top.description
        });
        dbTopics.push(dbTopic);
      }
      console.log(`   └─ Seeded ${dbTopics.length} Topics.`);

      // Distribute resources evenly across topics
      const topic1 = dbTopics[0];
      const topic2 = dbTopics[1];
      const topic3 = dbTopics[2];

      // ---------------------
      // Seed Resources (Matching prompt constraints exactly):
      // Each Subject has: 2 Notes, 5 Imp Qs, 2 Long, 2 Short, 2 Papers, 2 Books, 3 Videos
      // ---------------------

      // A. Notes (2)
      await Resource.create([
        {
          title: `${sub.name} Lecture Notes - Unit I & II`,
          type: 'note',
          subject: dbSubject._id,
          topic: topic1._id,
          fileUrl: '/uploads/sample-notes-unit-1.pdf',
          details: 'Handwritten classroom lecture notes for introductory concepts.'
        },
        {
          title: `${sub.name} Complete Reference Guide`,
          type: 'note',
          subject: dbSubject._id,
          topic: topic2._id,
          fileUrl: '/uploads/sample-notes-full.pdf',
          details: 'Reference materials compiled by department faculty.'
        }
      ]);

      // B. Important Questions (5)
      await Resource.create([
        {
          title: `Explain the architecture details of ${topic1.name} in detail.`,
          type: 'question',
          subject: dbSubject._id,
          topic: topic1._id,
          details: 'Expected 16 marks question.'
        },
        {
          title: `Differentiate between level-triggered and edge-triggered ${topic2.name}.`,
          type: 'question',
          subject: dbSubject._id,
          topic: topic2._id,
          details: 'Frequently asked 2 marks / 5 marks question.'
        },
        {
          title: `Explain the working principle and register mappings of ${topic3.name}.`,
          type: 'question',
          subject: dbSubject._id,
          topic: topic3._id,
          details: 'Expected 10 marks question.'
        },
        {
          title: `Illustrate the block diagram of internal functions in ${topic1.name}.`,
          type: 'question',
          subject: dbSubject._id,
          topic: topic1._id,
          details: 'Frequently asked 8 marks question.'
        },
        {
          title: `Compare the efficiency of various configurations in ${topic3.name}.`,
          type: 'question',
          subject: dbSubject._id,
          topic: topic3._id,
          details: 'Expected 5 marks question.'
        }
      ]);

      // C. Long Answers (2)
      await Resource.create([
        {
          title: `Explain internal structure and modes of ${topic1.name}`,
          type: 'long_answer',
          subject: dbSubject._id,
          topic: topic1._id,
          details: '16 Marks - Detailed answer with block layouts.',
          content: `### Architectural Features of ${topic1.name}\n\n1. **Core Layout**:\n   Discuss core register map: R0 to R12 (General Purpose), R13 (SP), R14 (LR), R15 (PC).\n\n2. **Registers and Memory Maps**:\n   Explain memory organization: code space, SRAM space, peripheral registers, private peripheral bus.\n\n3. **Modes of Operation**:\n   - **Thread Mode**: Normal application code execution. Entered on reset.\n   - **Handler Mode**: Exception handling. Privileged execution.\n\n4. **Instruction Pipeline**:\n   - Fetch, Decode, Execute phases.\n   - Branch predictors and single-cycle multipliers.`
        },
        {
          title: `Detail the mathematical derivation and design flowchart of ${topic2.name}`,
          type: 'long_answer',
          subject: dbSubject._id,
          topic: topic2._id,
          details: '12 Marks - Conceptual derivations and schematic diagrams.',
          content: `### Working Model and Principles of ${topic2.name}\n\n1. **Fundamental Concepts**:\n   Derivation of primary frequency response and mathematical limits for transfer profiles.\n\n2. **State Transition Equations**:\n   Write state transitions and differential schemas illustrating response thresholds.\n\n3. **Operation Configurations**:\n   - Configuration A: Low frequency limits, low latency.\n   - Configuration B: Wide frequency bands, high stability.\n\n4. **Design Steps**:\n   Determine system specifications -> Calculate coefficients -> Map to hardware resources -> Validate response.`
        }
      ]);

      // D. Short Answers (2)
      await Resource.create([
        {
          title: `Define the role and importance of ${topic2.name}`,
          type: 'short_answer',
          subject: dbSubject._id,
          topic: topic2._id,
          details: '2 Marks - Brief Explanation.',
          content: `The primary role of **${topic2.name}** is to manage prioritization of external events, ensuring the processor handles real-time inputs with minimum latency. Key advantages include low jitter, fast context nesting, and automated register backup.`
        },
        {
          title: `What is the significance of the SysTick timer under ${topic3.name}?`,
          type: 'short_answer',
          subject: dbSubject._id,
          topic: topic3._id,
          details: '2 Marks - Quick summary.',
          content: `SysTick is a dedicated 24-bit down-counter built into the processor core. Its primary significance is to provide a consistent, hardware-independent periodic interrupt to drive the scheduler of a Real-Time Operating System (RTOS) or handle delays.`
        }
      ]);

      // E. Previous Papers (2)
      await Resource.create([
        {
          title: `${sub.name} Semester Exam Paper - Nov/Dec 2024`,
          type: 'paper',
          subject: dbSubject._id,
          topic: topic1._id,
          fileUrl: '/uploads/sample-paper-2024.pdf',
          details: 'University terminal exam paper with solutions keys.'
        },
        {
          title: `${sub.name} Cycle Test Paper - March 2025`,
          type: 'paper',
          subject: dbSubject._id,
          topic: topic2._id,
          fileUrl: '/uploads/sample-paper-2025.pdf',
          details: 'Internal assessment question paper with marking scheme.'
        }
      ]);

      // F. Book References (2)
      await Resource.create([
        {
          title: `A Comprehensive Guide to ${sub.name} (4th Edition)`,
          type: 'book',
          subject: dbSubject._id,
          topic: topic1._id,
          url: 'https://books.google.com',
          details: 'Author: Dr. A. Rajshekar, Publisher: McGraw-Hill. Highly recommended for Units III & V.'
        },
        {
          title: `Principles of ${sub.name} Practice & Applications`,
          type: 'book',
          subject: dbSubject._id,
          topic: topic3._id,
          url: 'https://books.google.com',
          details: 'Author: William H. Stallings, Publisher: Pearson. Focuses on system interfacing models.'
        }
      ]);

      // G. YouTube Resources (3)
      await Resource.create([
        {
          title: `Introduction to ${topic1.name} - Lecture Series`,
          type: 'video',
          subject: dbSubject._id,
          topic: topic1._id,
          url: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Standard embed link placeholder
          details: 'Channel: ECE Academy. Visual graphics explaining internal registers and pipeline.'
        },
        {
          title: `Understanding ${topic2.name} Vectors & Handling`,
          type: 'video',
          subject: dbSubject._id,
          topic: topic2._id,
          url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          details: 'Channel: Learn Embedded. Interactive tutorial showing interrupt nesting setup.'
        },
        {
          title: `${topic3.name} - Timers & SysTick Setup Tutorial`,
          type: 'video',
          subject: dbSubject._id,
          topic: topic3._id,
          url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          details: 'Channel: Silicon Labs. Step by step PWM generation programming coding exercises.'
        }
      ]);

      // H. MCQs (10)
      await MCQ.create([
        {
          question: `Which register in ${topic1.name} holds the return address after subroutine calls?`,
          options: ['R12 (IP)', 'R13 (SP)', 'R14 (LR)', 'R15 (PC)'],
          correctOption: 2,
          explanation: 'R14 is the Link Register (LR) which stores the return address for subroutines and exception execution.',
          subject: dbSubject._id,
          topic: topic1._id
        },
        {
          question: `In ${topic1.name}, Thread mode is entered during:`,
          options: ['Reset and exception return', 'Exception handling', 'Hardware interrupts', 'DMA request'],
          correctOption: 0,
          explanation: 'Thread Mode is entered on reset and when returning from exception handlers.',
          subject: dbSubject._id,
          topic: topic1._id
        },
        {
          question: `What is the stack type used in ${topic1.name} processor stack pointer?`,
          options: ['Full Decending', 'Full Ascending', 'Empty Decending', 'Empty Ascending'],
          correctOption: 0,
          explanation: 'ARM Cortex-M3 processor uses a Full Descending stack model.',
          subject: dbSubject._id,
          topic: topic1._id
        },
        {
          question: `Which controller is responsible for low-latency exception and interrupt handling in ${topic2.name}?`,
          options: ['DMA Controller', 'NVIC (Nested Vectored Interrupt Controller)', 'SysTick Controller', 'APIC'],
          correctOption: 1,
          explanation: 'The NVIC works directly with the processor core to handle nested interrupts with very low latency.',
          subject: dbSubject._id,
          topic: topic2._id
        },
        {
          question: `How many priority registers are available in the NVIC for interrupts?`,
          options: ['32', '64', '128', '240'],
          correctOption: 3,
          explanation: 'The NVIC supports up to 240 external interrupt priority entries in physical implementations.',
          subject: dbSubject._id,
          topic: topic2._id
        },
        {
          question: `If two interrupts have the same priority level, which one is handled first?`,
          options: ['The one with higher exception number', 'The one with lower exception number', 'Dispatched at random', 'Handled concurrently'],
          correctOption: 1,
          explanation: 'If priorities match, the handler resolves exceptions according to their hardware channel number (lower exception number wins).',
          subject: dbSubject._id,
          topic: topic2._id
        },
        {
          question: `What is the size of the counter register in the SysTick timer under ${topic3.name}?`,
          options: ['8-bit', '16-bit', '24-bit', '32-bit'],
          correctOption: 2,
          explanation: 'SysTick is a 24-bit down-counter system timer.',
          subject: dbSubject._id,
          topic: topic3._id
        },
        {
          question: `Which bit of the Control and Status Register enables the SysTick interrupt?`,
          options: ['ENABLE (Bit 0)', 'TICKINT (Bit 1)', 'CLKSOURCE (Bit 2)', 'COUNTFLAG (Bit 16)'],
          correctOption: 1,
          explanation: 'TICKINT (Bit 1) determines whether count reaching 0 triggers a SysTick exception request.',
          subject: dbSubject._id,
          topic: topic3._id
        },
        {
          question: `What frequency does the CPU core divide by if SysTick uses the external reference clock?`,
          options: ['Depends on implementation (usually 8)', 'Does not divide', 'Divides by 2', 'Divides by 16'],
          correctOption: 0,
          explanation: 'Typically, the external clock source divides the core clock by 8, though microcontrollers vary.',
          subject: dbSubject._id,
          topic: topic3._id
        },
        {
          question: `Which registers are pushed to stack automatically on interrupt reception?`,
          options: ['R0-R3, R12, LR, PC, xPSR', 'R0-R7, LR, PC', 'R4-R11, SP, LR', 'All core registers'],
          correctOption: 0,
          explanation: 'The hardware automatically stacks R0-R3, R12, LR, PC, and xPSR in single-cycle operation.',
          subject: dbSubject._id,
          topic: topic1._id
        }
      ]);

      console.log(`   └─ Seeded all resources & MCQs for ${dbSubject.name}.`);
    }

    console.log('🎉 Database seeding complete.');
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
