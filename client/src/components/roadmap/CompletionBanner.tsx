import { Trophy } from "lucide-react";
import { motion } from "framer-motion";

const CompletionBanner = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -15 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6 rounded-2xl border border-green-500/20 bg-green-500/10 p-5"
    >
      <div className="flex items-center gap-3">
        <Trophy
          size={28}
          className="text-green-400"
        />

        <div>
          <h3 className="text-green-400 font-semibold">
            Roadmap Completed!
          </h3>

          <p className="text-gray-300 text-sm mt-1">
            Congratulations on finishing this
            learning journey.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default CompletionBanner;